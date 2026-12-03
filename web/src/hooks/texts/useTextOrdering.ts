"use client";
import { groupsApi } from "@/api/groups";
import { errorMessage } from "@/api/library";
import type { ProjectContent } from "@/types/library";
import { useRef, type PointerEvent } from "react";
type Options = {
  data: ProjectContent | null;
  setData: (
    value:
      | ProjectContent
      | null
      | ((current: ProjectContent | null) => ProjectContent | null),
  ) => void;
  pending: boolean;
  setError: (error: string) => void;
  load: () => Promise<ProjectContent>;
};
export function useTextOrdering({
  data,
  setData,
  pending,
  setError,
  load,
}: Options) {
  const drag = useRef<number | null>(null);
  const order = useRef<number[]>([]);
  function beginDrag(event: PointerEvent<HTMLButtonElement>, id: number) {
    if (pending) return;
    drag.current = id;
    order.current = (
      data?.texts.filter((text) => text.parent === null) ?? []
    ).map((text) => text.id);
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function dragOver(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current === null) return;
    const row = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-text-id]");
    const target = Number(row?.dataset.textId);
    if (!target || target === drag.current) return;
    const ids = [...order.current];
    const from = ids.indexOf(drag.current);
    const to = ids.indexOf(target);
    if (from < 0 || to < 0) return;
    ids.splice(from, 1);
    ids.splice(to, 0, drag.current);
    order.current = ids;
    setData(
      (current) =>
        current && {
          ...current,
          texts: current.texts
            .map((text) =>
              text.parent === null
                ? { ...text, position: ids.indexOf(text.id) }
                : text,
            )
            .sort((a, b) => a.position - b.position),
        },
    );
  }
  async function finishDrag() {
    if (drag.current === null) return;
    drag.current = null;
    setError("");
    try {
      await groupsApi.reorder(data!.group.id, {
        ids: order.current,
      });
    } catch (reason) {
      setError(errorMessage(reason));
      try {
        setData(await load());
      } catch {
        /* Keep editor draft. */
      }
    }
  }
  async function keyboardOrder(id: number, direction: number) {
    const ids = (data?.texts.filter((text) => text.parent === null) ?? []).map(
      (text) => text.id,
    );
    const from = ids.indexOf(id),
      to = from + direction;
    if (to < 0 || to >= ids.length) return;
    [ids[from], ids[to]] = [ids[to], ids[from]];
    try {
      await groupsApi.reorder(data!.group.id, { ids });
      setData(
        (current) =>
          current && {
            ...current,
            texts: current.texts
              .map((text) =>
                text.parent === null
                  ? { ...text, position: ids.indexOf(text.id) }
                  : text,
              )
              .sort((a, b) => a.position - b.position),
          },
      );
    } catch (reason) {
      setError(errorMessage(reason));
    }
  }

  return { beginDrag, dragOver, finishDrag, keyboardOrder };
}
