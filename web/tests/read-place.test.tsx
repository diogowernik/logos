import { useReadingProgress } from "@/hooks/texts/useReadingProgress";
import { bookReadingKey, placeKey, readingKey } from "@/utils/reading-storage";
import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

let resize: () => void;
const scrollTo = vi.fn();
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("scrollTo", scrollTo.mockReset());
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    value: "visible",
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
});

function Document() {
  const ref = useRef<HTMLElement>(null);
  useReadingProgress(
    ref,
    7,
    2,
    {
      path: "/texts/2",
      bookTitle: "Livro",
      textTitle: "Capítulo",
    },
    1,
  );
  return (
    <article
      ref={(element) => {
        ref.current = element;
        if (element)
          element.getClientRects = () => ({ length: 1 }) as DOMRectList;
      }}
    >
      <div className="markdown">
        <p
          ref={(element) => {
            if (element)
              element.getBoundingClientRect = () =>
                ({ top: 40, bottom: 140, height: 100 }) as DOMRect;
          }}
        >
          Conteúdo confidencial um.
        </p>
        <p
          ref={(element) => {
            if (element)
              element.getBoundingClientRect = () =>
                ({ top: 140, bottom: 240, height: 100 }) as DOMRect;
          }}
        >
          Conteúdo confidencial dois.
        </p>
      </div>
    </article>
  );
}

it("restores the saved block after layout and does not jump after user interaction", () => {
  localStorage.setItem(
    placeKey(7, 2),
    JSON.stringify({ block: 1, offset: 0.5 }),
  );
  render(<Document />);
  expect(scrollTo).toHaveBeenCalledWith({ top: 94, behavior: "instant" });
  act(() => window.dispatchEvent(new Event("wheel")));
  scrollTo.mockClear();
  act(() => resize());
  expect(scrollTo).not.toHaveBeenCalled();
});

it("stores only position and titles per account, ignoring hidden layout", () => {
  render(<Document />);
  act(() => window.dispatchEvent(new Event("scroll")));
  const saved = localStorage.getItem(readingKey(7));
  expect(saved).toContain("/texts/2");
  expect(localStorage.getItem(bookReadingKey(7, 1))).toBe(saved);
  expect(saved).not.toContain("Conteúdo confidencial");
  expect(localStorage.getItem(readingKey(8))).toBeNull();
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    value: "hidden",
  });
  act(() => window.dispatchEvent(new Event("scroll")));
  expect(localStorage.getItem(readingKey(7))).toBe(saved);
});
