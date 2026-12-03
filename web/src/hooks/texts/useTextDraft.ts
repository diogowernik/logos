"use client";
import { useDrafts, type Draft } from "@/context/DraftContext";
import type { Text } from "@/types/library";
import { useCallback, useState } from "react";
export function useTextDraft(
  initialTextId: number | undefined,
  projectId: string,
  group?: number,
) {
  const drafts = useDrafts();
  const key = initialTextId
    ? `text:${initialTextId}`
    : `new:${projectId}:${group ?? "default"}`;
  const empty = { title: "", body: "", baseTitle: "", baseBody: "" };
  const [draft, setDraft] = useState<Draft>(() => drafts.get(key) ?? empty);
  const update = useCallback(
    (patch: Partial<Draft>) =>
      setDraft((current) => {
        const next = { ...current, ...patch };
        drafts.set(key, next);
        return next;
      }),
    [drafts, key],
  );
  const choose = useCallback(
    (text: Text | null, restore = false) => {
      const cached = drafts.get(key);
      const next =
        restore &&
        cached &&
        (cached.title !== cached.baseTitle || cached.body !== cached.baseBody)
          ? cached
          : {
              title: text?.title ?? "",
              body: text?.markdown ?? "",
              baseTitle: text?.title ?? "",
              baseBody: text?.markdown ?? "",
            };
      drafts.set(key, next);
      setDraft(next);
    },
    [drafts, key],
  );
  return {
    title: draft.title,
    body: draft.body,
    setTitle: (title: string) => update({ title }),
    setBody: (body: string) => update({ body }),
    dirty: draft.title !== draft.baseTitle || draft.body !== draft.baseBody,
    choose,
    discard: () => update({ title: draft.baseTitle, body: draft.baseBody }),
    saved: (text: Text) => {
      choose(text);
      drafts.delete(key);
    },
  };
}
