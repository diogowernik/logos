"use client";
import {
  bookReadingKey,
  placeKey,
  readingKey,
  type ReadingPlace,
} from "@/utils/reading-storage";
import { useEffect, type RefObject } from "react";

export function useReadingProgress(
  article: RefObject<HTMLElement | null>,
  userId: number,
  textId: number,
  identity: Pick<ReadingPlace, "path" | "bookTitle" | "textTitle">,
  projectId: number,
) {
  const { path, bookTitle, textTitle } = identity;
  useEffect(() => {
    const element = article.current;
    if (!element) return;
    let saved = { block: 0, offset: 0 };
    let hasSaved = false;
    let interacted = false;
    let frame = 0;
    function store() {
      try {
        localStorage.setItem(placeKey(userId, textId), JSON.stringify(saved));
        const reading = JSON.stringify({
          ...saved,
          path,
          bookTitle,
          textTitle,
        });
        localStorage.setItem(readingKey(userId), reading);
        localStorage.setItem(bookReadingKey(userId, projectId), reading);
      } catch {
        /* Reading and copying do not require local storage. */
      }
    }
    try {
      const value = JSON.parse(
        localStorage.getItem(placeKey(userId, textId)) || "null",
      );
      if (
        value &&
        Number.isSafeInteger(value.block) &&
        value.block >= 0 &&
        Number.isFinite(value.offset) &&
        value.offset >= 0 &&
        value.offset <= 1
      ) {
        saved = value;
        hasSaved = true;
      }
    } catch {
      /* Ignore invalid or unavailable storage. */
    }
    store();
    const visible = () =>
      document.visibilityState !== "hidden" &&
      Boolean(element.getClientRects().length);
    function blocks() {
      return element!.querySelectorAll<HTMLElement>(".markdown > *");
    }
    function restore() {
      if (!hasSaved || interacted || !visible()) return;
      const nodes = blocks();
      const block = nodes[Math.min(saved.block, nodes.length - 1)];
      if (!block) return;
      const rect = block.getBoundingClientRect();
      window.scrollTo({
        top: Math.max(
          0,
          window.scrollY + rect.top + rect.height * saved.offset - 96,
        ),
        behavior: "instant",
      });
    }
    function save() {
      if (!visible()) return;
      const nodes = Array.from(blocks());
      const index = nodes.findIndex(
        (node) => node.getBoundingClientRect().bottom > 96,
      );
      if (index < 0) return;
      const rect = nodes[index].getBoundingClientRect();
      saved = {
        block: index,
        offset: Math.max(
          0,
          Math.min(1, (96 - rect.top) / Math.max(1, rect.height)),
        ),
      };
      store();
    }
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(save);
    }
    const interact = () => {
      interacted = true;
    };
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(restore)
        : null;
    observer?.observe(element);
    frame = requestAnimationFrame(restore);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);
    for (const event of ["wheel", "touchstart", "pointerdown", "keydown"])
      window.addEventListener(event, interact, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      save();
      observer?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", save);
      for (const event of ["wheel", "touchstart", "pointerdown", "keydown"])
        window.removeEventListener(event, interact);
    };
  }, [article, userId, textId, projectId, path, bookTitle, textTitle]);
}
