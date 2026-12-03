import type { Project, ProjectContent } from "@/types/library";
import { endpoints } from "./endpoints";
import { libraryRequest } from "./library";
type BookInput = Partial<
  Pick<Project, "title" | "subtitle" | "author" | "collection" | "cover">
>;
type Id = string | number;
export const booksApi = {
  list: (search?: string) =>
    libraryRequest<Project[]>(
      endpoints.books + (search ? `?search=${encodeURIComponent(search)}` : ""),
    ),
  get: (id: Id) => libraryRequest<Project>(endpoints.book(id)),
  content: (id: Id, group?: number) =>
    libraryRequest<ProjectContent>(endpoints.content(id, group)),
  create: (data: BookInput) =>
    libraryRequest<Project>("projects", "POST", data),
  update: (id: Id, data: BookInput) =>
    libraryRequest<Project>(endpoints.book(id), "PATCH", data),
  remove: (id: Id) => libraryRequest<void>(endpoints.book(id), "DELETE"),
  duplicate: (id: Id) =>
    libraryRequest<Project>(`projects/${id}/duplicate`, "POST"),
  inbox: () => libraryRequest<Project>("projects/inbox", "POST"),
  cover: (id: Id, data: FormData) =>
    libraryRequest<Project>(`projects/${id}/cover`, "POST", data),
};
