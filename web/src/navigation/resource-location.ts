import type { Collection, Project } from "@/types/library";
import { locationUrl, type Mode } from "./location";
export const projectLocation = (
  project: Pick<Project, "slug">,
  group?: number,
  mode: Mode = "work",
) => locationUrl({ kind: "book", slug: project.slug, group, mode });
export const collectionLocation = (collection: Pick<Collection, "slug">) =>
  locationUrl({ kind: "collection", slug: collection.slug, mode: "work" });
export const textPath = (id: number, mode: Mode = "work") =>
  locationUrl({ kind: "text", id, mode });
export const libraryPath = (mode: Mode = "work") =>
  locationUrl({ kind: "library", mode });
export const newTextPath = (book?: { slug: string; group: number }) =>
  locationUrl({ kind: "new", mode: "work", book });
