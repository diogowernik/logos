"use client";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Box from "@mui/material/Box";
import { AppNavigationHeader } from "@/components/AppNavigationHeader";
import { lastPageKey } from "@/components/pwa/navigation";
import { ReadMain, ReadSurface } from "@/theme/read";
import { ReadHeaderContext } from "./ReadHeaderSlot";
import { readDestination } from "./paths";

export function ReadShell({ children, userId }: { children: ReactNode; userId: number }) {
  const pathname = usePathname();
  const [headerHost, setHeaderHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!readDestination(pathname)) return;
    try { localStorage.setItem(lastPageKey(userId), pathname); }
    catch { /* Reading works without browser storage. */ }
  }, [pathname, userId]);
  return <ReadHeaderContext.Provider value={headerHost}><ReadSurface>
    <AppNavigationHeader mode="read" actions={<Box ref={setHeaderHost} />} />
    <ReadMain component="main">{children}</ReadMain>
  </ReadSurface></ReadHeaderContext.Provider>;
}
