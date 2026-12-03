"use client";
import { booksApi } from "@/api/books";
import { errorMessage } from "@/api/library";
import { textsApi } from "@/api/texts";
import {
  libraryPath,
  projectLocation,
  textPath,
} from "@/navigation/resource-location";
import type { ProjectContent, Text } from "@/types/library";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
type Options = {
  selected: Text | null;
  data: ProjectContent | null;
  canLeave(): Promise<boolean>;
  refresh(id: number | null): Promise<void>;
  refreshLibrary(): Promise<void>;
};
export function useTextActions({
  selected,
  data,
  canLeave,
  refresh,
  refreshLibrary,
}: Options) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [moving, setMoving] = useState(false);
  async function textAction(action: "duplicate" | "delete" | "promote") {
    if (!selected || !(await canLeave())) return;
    if (
      action === "delete" &&
      !window.confirm("Excluir este texto e suas variações?")
    )
      return;
    setPending(true);
    setError("");
    try {
      if (action === "delete") {
        await textsApi.remove(selected.id);
        await refresh(null);
        router.push(
          data && !data.project.is_inbox
            ? projectLocation(data.project)
            : libraryPath(),
        );
      } else {
        const result = await (action === "promote"
          ? textsApi.promote(selected.id)
          : textsApi.duplicate(selected.id));
        await refresh(result.id);
        router.push(textPath(result.id));
      }
      await refreshLibrary();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  }

  async function move(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const destination = String(
      new FormData(event.currentTarget).get("project"),
    );
    if (!selected || !(await canLeave())) return;
    setPending(true);
    setError("");
    try {
      const target =
        destination === "loose"
          ? (await booksApi.inbox()).id
          : Number(destination);
      await textsApi.move(selected.id, {
        ...(destination.startsWith("group:")
          ? { group: Number(destination.slice(6)) }
          : { project: target }),
      });
      await refreshLibrary();
      setMoving(false);
      router.push(textPath(selected.id));
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  }

  return { textAction, move, pending, error, moving, setMoving };
}
