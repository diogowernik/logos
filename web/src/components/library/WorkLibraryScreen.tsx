"use client";
import { AppFrame } from "@/components/app/AppFrame";
import { Library } from "./Library";
export function WorkLibraryScreen({
  collectionId,
  collectionSlug,
  createKind,
  autofocus,
}: {
  collectionId?: number;
  collectionSlug?: string;
  createKind?: "project" | "collection" | null;
  autofocus?: boolean;
}) {
  return (
    <AppFrame
      location={
        collectionSlug
          ? { kind: "collection", slug: collectionSlug, mode: "work" }
          : { kind: "library", mode: "work" }
      }
    >
      <Library
        collectionId={collectionId}
        createKind={createKind}
        autofocus={autofocus}
      />
    </AppFrame>
  );
}
