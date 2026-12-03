"use client";
import { AppFrame } from "@/components/app/AppFrame";
import type { AppLocation } from "@/navigation/location";
import type { ProjectContent } from "@/types/library";
import { WorkBook } from "./WorkBook";
export function WorkBookScreen({
  location,
  projectId,
  textId,
  creating = false,
  initialContent,
}: {
  location: AppLocation;
  projectId: number;
  textId?: number;
  creating?: boolean;
  initialContent?: ProjectContent;
}) {
  return (
    <AppFrame location={location}>
      <WorkBook
        key={`${projectId}-${initialContent?.group.id ?? "default"}-${textId ?? "book"}-${creating}`}
        projectId={String(projectId)}
        initialContent={initialContent}
        initialTextId={textId}
        initialView={creating ? "new" : textId ? "text" : "overview"}
      />
    </AppFrame>
  );
}
