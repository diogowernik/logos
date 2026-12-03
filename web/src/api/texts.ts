import type { Text, TextSummary } from "@/types/library";
import { endpoints } from "./endpoints";
import { libraryRequest } from "./library";
type Id = string | number;
export const textsApi = {
  get: (id: Id) => libraryRequest<Text>(endpoints.text(id)),
  search: (search: string) =>
    libraryRequest<TextSummary[]>(`texts?search=${encodeURIComponent(search)}`),
  loose: () => libraryRequest<TextSummary[]>("texts?loose=1"),
  recent: () => libraryRequest<TextSummary[]>("texts/recent"),
  save: (
    id: Id | undefined,
    data: Partial<
      Pick<Text, "title" | "markdown" | "group" | "project" | "parent">
    >,
  ) =>
    libraryRequest<Text>(
      id ? endpoints.text(id) : "texts",
      id ? "PATCH" : "POST",
      data,
    ),
  remove: (id: Id) => libraryRequest<void>(endpoints.text(id), "DELETE"),
  duplicate: (id: Id) => libraryRequest<Text>(`texts/${id}/duplicate`, "POST"),
  promote: (id: Id) =>
    libraryRequest<Text>(endpoints.text(id), "PATCH", { parent: null }),
  move: (id: Id, data: { group?: number; project?: number }) =>
    libraryRequest<Text>(`texts/${id}/move`, "POST", data),
  open: (id: Id) => libraryRequest<void>(`texts/${id}/open`, "POST"),
};
