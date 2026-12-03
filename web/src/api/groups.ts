import type { EpubArtifact, TextGroup } from "@/types/library";
import { endpoints } from "./endpoints";
import { libraryRequest } from "./library";
export const groupsApi = {
  markdown: (id: number) =>
    libraryRequest<{ markdown: string }>(endpoints.markdown(id)),
  create: (data: { project: number; name?: string }) =>
    libraryRequest<TextGroup>("groups", "POST", data),
  duplicate: (id: number, data: { name?: string }) =>
    libraryRequest<TextGroup>(`groups/${id}/duplicate`, "POST", data),
  rename: (id: number, data: { name?: string }) =>
    libraryRequest<TextGroup>(`groups/${id}`, "PATCH", data),
  makeDefault: (id: number) =>
    libraryRequest<void>(`groups/${id}/default`, "POST"),
  remove: (id: number) => libraryRequest<void>(`groups/${id}`, "DELETE"),
  reorder: (id: number, data: { ids: number[] }) =>
    libraryRequest<void>(`groups/${id}/reorder`, "POST", data),
  generateEpub: (id: number) =>
    libraryRequest<EpubArtifact>(`groups/${id}/epub`, "POST"),
  removeEpub: (id: number) =>
    libraryRequest<void>(`groups/${id}/epub`, "DELETE"),
};
