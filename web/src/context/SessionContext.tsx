"use client";
import type { CurrentUser } from "@/types/session";
import { createContext, useContext, type ReactNode } from "react";
const SessionContext = createContext<CurrentUser | null>(null);
export function SessionProvider({
  user,
  children,
}: {
  user: CurrentUser;
  children: ReactNode;
}) {
  return (
    <SessionContext.Provider value={user}>{children}</SessionContext.Provider>
  );
}
export function useSession() {
  const user = useContext(SessionContext);
  if (!user) throw new Error("Sessão ausente.");
  return user;
}
