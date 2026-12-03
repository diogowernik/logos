"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
export type Draft = {
  title: string;
  body: string;
  baseTitle: string;
  baseBody: string;
};
const DraftContext = createContext<Map<string, Draft> | null>(null);
export function DraftProvider({ children }: { children: ReactNode }) {
  const [drafts] = useState(() => new Map<string, Draft>());
  useEffect(() => {
    const store = drafts;
    const warn = (event: BeforeUnloadEvent) => {
      if (
        [...store.values()].some(
          (d) => d.title !== d.baseTitle || d.body !== d.baseBody,
        )
      ) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      store.clear();
    };
  }, [drafts]);
  return (
    <DraftContext.Provider value={drafts}>{children}</DraftContext.Provider>
  );
}
export function useDrafts() {
  const value = useContext(DraftContext);
  if (!value) throw new Error("DraftProvider ausente.");
  return value;
}
