"use client";
import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

export const ReadHeaderContext = createContext<HTMLElement | null>(null);

export function ReadHeaderAction({ children }: { children: ReactNode }) {
  const host = useContext(ReadHeaderContext);
  return host ? createPortal(children, host) : null;
}
