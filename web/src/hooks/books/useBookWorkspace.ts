"use client";
import { groupsApi } from "@/api/groups";
import { errorMessage } from "@/api/library";
import { textsApi } from "@/api/texts";
import { useLibrary } from "@/context/LibraryContext";
import { useNavigation } from "@/context/NavigationContext";
import { useTextActions } from "@/hooks/texts/useTextActions";
import { useTextDraft } from "@/hooks/texts/useTextDraft";
import { useTextOrdering } from "@/hooks/texts/useTextOrdering";
import { textPath } from "@/navigation/resource-location";
import type { EpubImportJob } from "@/types/imports";
import type {
  EpubArtifact,
  Project,
  ProjectContent,
  Text,
} from "@/types/library";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useBookActions } from "./useBookActions";
import { useBookContent } from "./useBookContent";
export type BookWorkspaceOptions = {
  projectId: string;
  initialView?: "overview" | "text" | "new";
  initialTextId?: number;
  initialContent?: ProjectContent;
};
export function useBookWorkspace({
  projectId,
  initialView = "overview",
  initialTextId,
  initialContent,
}: BookWorkspaceOptions) {
  const router = useRouter();
  const {
    projects,
    collections,
    refresh: refreshLibrary,
    setActive,
  } = useLibrary();
  const navigation = useNavigation();
  const { publish } = navigation;
  const {
    data,
    error: contentError,
    setData,
    load: loadContent,
  } = useBookContent(projectId, initialContent?.group.id, initialContent);
  const draft = useTextDraft(
    initialTextId,
    projectId,
    initialContent?.group.id,
  );
  const { title, body, setTitle, setBody, dirty } = draft;
  const [selected, setSelected] = useState<Text | null>(null);
  const [view] = useState<"overview" | "text">(
    initialView === "overview" ? initialView : "text",
  );
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [importPending, setImportPending] = useState(false);
  const groupRef = useRef<number | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const bookActions = useBookActions({
    projectId,
    data,
    setData,
    refresh,
    refreshLibrary,
    canLeave,
  });
  const textActions = useTextActions({
    selected,
    data,
    canLeave,
    refresh,
    refreshLibrary,
  });
  const { beginDrag, dragOver, finishDrag, keyboardOrder } = useTextOrdering({
    data,
    setData,
    pending:
      pending || bookActions.pending || textActions.pending || importPending,
    setError,
    load: () => loadContent(groupRef.current ?? undefined),
  });
  function choose(text: Text | null) {
    setSelected(text);
    draft.choose(text);
    setNotice("");
  }
  useEffect(() => {
    if (initialTextId) void textsApi.open(initialTextId).catch(() => {});
  }, [initialTextId]);
  const initialized = useRef(false);
  useEffect(() => {
    if (!data || initialized.current) return;
    initialized.current = true;
    groupRef.current = data.group.id;
    const first = data.texts.find((text) => text.id === initialTextId) ?? null;
    setSelected(first);
    draft.choose(first, true);
  }, [data, initialTextId, draft]);
  useEffect(() => {
    setActive({
      project: Number(projectId),
      text: view === "text" ? (selected?.id ?? null) : null,
    });
    return () => setActive(null);
  }, [projectId, selected?.id, view, setActive]);
  useEffect(() => {
    if (!data) return;
    const book = data.project.is_inbox
      ? undefined
      : { slug: data.project.slug, group: data.group.id };
    if (selected && view === "text")
      publish({ kind: "text", id: selected.id, mode: "work", book });
    else if (initialView === "new")
      publish({ kind: "new", mode: "work", book });
    else if (book) publish({ kind: "book", mode: "work", ...book });
  }, [data, selected, view, initialView, publish]);
  useEffect(() => {
    const guard = {
      dirty,
      busy:
        pending ||
        bookActions.pending ||
        textActions.pending ||
        importPending ||
        !data,
      discard: draft.discard,
      save: async () => {
        const text = await save(false);
        return {
          kind: "text" as const,
          mode: "work" as const,
          id: text.id,
          book:
            data && !data.project.is_inbox
              ? { slug: data.project.slug, group: text.group }
              : undefined,
        };
      },
    };
    navigation.guard.current = guard;
    return () => {
      if (navigation.guard.current === guard) navigation.guard.current = null;
    };
  });
  async function canLeave() {
    return (await navigation.confirmExit()).allow;
  }

  async function refresh(id: number | null, group?: number) {
    const content = await loadContent(group ?? groupRef.current ?? undefined);
    groupRef.current = content.group.id;
    setData(content);
    choose(content.texts.find((text) => text.id === id) ?? null);
  }

  async function save(navigate = true) {
    setPending(true);
    setError("");
    setNotice("");
    try {
      const saved = await textsApi.save(selected?.id, {
        title,
        markdown: body,
        ...(!selected ? { group: data!.group.id } : {}),
      });
      const wasNew = !selected;
      setSelected(saved);
      draft.saved(saved);
      setData(
        (current) =>
          current && {
            ...current,
            texts: [
              ...current.texts.filter((text) => text.id !== saved.id),
              saved,
            ],
          },
      );
      setNotice("Salvo");
      try {
        await loadContent(saved.group);
        await refreshLibrary();
      } catch {
        setNotice("Salvo. Não foi possível atualizar a lista agora.");
      }
      if (wasNew && navigate && mounted.current)
        router.replace(textPath(saved.id));
      return saved;
    } catch (reason) {
      setError(errorMessage(reason));
      throw reason;
    } finally {
      setPending(false);
    }
  }

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Markdown copiado");
    } catch {
      setError(
        "Não foi possível copiar. Selecione o Markdown e copie manualmente.",
      );
    }
  }

  async function copyTexts() {
    try {
      await copy((await groupsApi.markdown(data!.group.id)).markdown);
    } catch (reason) {
      setError(errorMessage(reason));
    }
  }

  function updateCover(updated: Project) {
    setData((current) => current && { ...current, project: updated });
    void loadContent(groupRef.current ?? undefined)
      .then(setData)
      .catch((reason) => setError(errorMessage(reason)));
    void refreshLibrary();
  }

  function updateEpub(epub: EpubArtifact | null) {
    setData((current) => current && { ...current, epub });
  }
  function updateImport(job: EpubImportJob) {
    setData(
      (current) =>
        current && {
          ...current,
          imports: [
            job,
            ...(current.imports ?? []).filter((item) => item.id !== job.id),
          ],
        },
    );
  }
  async function refreshAfterImport(groupId?: number) {
    if (groupId) groupRef.current = groupId;
    await refresh(null);
    await refreshLibrary();
  }
  return {
    ...bookActions,
    ...textActions,
    data,
    selected,
    title,
    setTitle,
    body,
    setBody,
    view,
    error:
      error ||
      bookActions.error ||
      textActions.error ||
      contentError?.message ||
      "",
    notice,
    pending:
      pending || bookActions.pending || textActions.pending || importPending,
    dirty,
    projects,
    collections,
    copyTexts,
    updateCover,
    save,
    copy,
    beginDrag,
    dragOver,
    finishDrag,
    keyboardOrder,
    updateEpub,
    updateImport,
    refreshAfterImport,
    setImportPending,
  };
}
