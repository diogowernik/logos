"use client";
import { booksApi } from "@/api/books";
import { groupsApi } from "@/api/groups";
import { errorMessage } from "@/api/library";
import { libraryPath, projectLocation } from "@/navigation/resource-location";
import type { ProjectContent } from "@/types/library";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { useBookContent } from "./useBookContent";
type Options = {
  projectId: string;
  data: ProjectContent | null;
  setData: ReturnType<typeof useBookContent>["setData"];
  refresh(id: number | null, group?: number): Promise<void>;
  refreshLibrary(): Promise<void>;
  canLeave(): Promise<boolean>;
};
export function useBookActions({
  projectId,
  data,
  setData,
  refresh,
  refreshLibrary,
  canLeave,
}: Options) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [properties, setProperties] = useState(false);
  async function projectAction(action: "duplicate" | "delete") {
    if (!data || !(await canLeave())) return;
    if (
      action === "delete" &&
      !window.confirm("Excluir o livro, todos os grupos, textos e arquivos?")
    )
      return;
    setPending(true);
    setError("");
    try {
      if (action === "delete") {
        await booksApi.remove(projectId);
        await refreshLibrary();
        router.push(libraryPath());
      } else {
        const project = await booksApi.duplicate(projectId);
        await refreshLibrary();
        router.push(projectLocation(project));
      }
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  }

  async function selectGroup(id: number) {
    if (!data || !(await canLeave())) return;
    setPending(true);
    setError("");
    try {
      await refresh(null, id);
      router.push(projectLocation(data.project, id));
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  }

  async function groupAction(
    action: "create" | "duplicate" | "default" | "delete" | "rename",
    name?: string,
    targetId?: number,
  ) {
    if (!data || !(await canLeave())) return;
    if (
      action === "delete" &&
      !window.confirm(
        "Excluir este grupo, seus textos e seu EPUB? Os arquivos do livro serão mantidos.",
      )
    )
      return;
    setPending(true);
    setError("");
    try {
      let id = targetId ?? data.group.id;
      if (action === "create") {
        id = (await groupsApi.create({ project: data.project.id, name })).id;
      } else if (action === "duplicate") {
        id = (await groupsApi.duplicate(id, { name })).id;
      } else if (action === "rename") {
        await groupsApi.rename(id, { name });
      } else if (action === "default") {
        await groupsApi.makeDefault(id);
      } else {
        await groupsApi.remove(id);
        id = data.project.default_group;
      }
      await refresh(null, id);
      await refreshLibrary();
      router.replace(projectLocation(data.project, id));
    } catch (reason) {
      setError(errorMessage(reason));
      throw reason;
    } finally {
      setPending(false);
    }
  }

  async function saveProperties(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const project = await booksApi.update(projectId, {
        title: String(form.get("title") ?? ""),
        subtitle: String(form.get("subtitle") ?? ""),
        author: String(form.get("author") ?? ""),
        ...(!data?.project.is_inbox
          ? {
              collection: form.get("collection")
                ? Number(form.get("collection"))
                : null,
            }
          : {}),
      });
      setData((current) => current && { ...current, project });
      setProperties(false);
      await refreshLibrary();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  }

  return {
    projectAction,
    selectGroup,
    groupAction,
    saveProperties,
    properties,
    setProperties,
    error,
    pending,
  };
}
