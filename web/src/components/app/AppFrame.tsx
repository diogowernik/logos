"use client";
import { LibrarySidebar } from "@/components/library/LibrarySidebar";
import { LibraryProvider } from "@/context/LibraryContext";
import { useLocation } from "@/context/NavigationContext";
import { type AppLocation } from "@/navigation/location";
import { ReadMain, ReadSurface } from "@/theme/read";
import type { ReactNode } from "react";
import { AppHeader } from "./AppHeader";
import { WorkHeader } from "./WorkHeader";
import { WorkLayout } from "./WorkLayout";
export function AppFrame({
  location,
  actions,
  children,
}: {
  location: AppLocation;
  actions?: ReactNode;
  children: ReactNode;
}) {
  useLocation(location);
  if (location.mode === "work")
    return (
      <LibraryProvider>
        <WorkLayout
          header={<WorkHeader />}
          left={<LibrarySidebar />}
          right={null}
          leftLabel="Navegação da biblioteca"
          rightLabel="Painel de trabalho"
        >
          {children}
        </WorkLayout>
      </LibraryProvider>
    );
  return (
    <ReadSurface>
      <AppHeader mode="read" actions={actions} />
      <ReadMain component="main">{children}</ReadMain>
    </ReadSurface>
  );
}
