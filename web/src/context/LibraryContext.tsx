"use client";
import { useLibraryData } from "@/hooks/books/useLibraryData";
import { createContext, useContext, type ReactNode } from "react";
type LibraryState = ReturnType<typeof useLibraryData>;
const LibraryContext = createContext<LibraryState | null>(null);
export function LibraryProvider({ children }: { children: ReactNode }) {
  const state = useLibraryData();
  return (
    <LibraryContext.Provider value={state}>{children}</LibraryContext.Provider>
  );
}
export function useLibrary() {
  const state = useContext(LibraryContext);
  if (!state) throw new Error("LibraryProvider ausente.");
  return state;
}
