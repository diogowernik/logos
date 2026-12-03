import type { ExtractionInput, ExtractionPreview } from "@/types/imports";
import type { SourceFile } from "@/types/sources";
import { libraryRequest } from "./library";
export const sourcesApi = {
  downloadUrl: (book: number, name: string) =>
    `/api/library/projects/${book}/markdown-file?name=${encodeURIComponent(name)}`,
  list: (book: number, kind: "markdown" | "epub", group?: number) =>
    libraryRequest<SourceFile[]>(
      `projects/${book}/${kind === "markdown" ? "markdown-files" : "local-epubs"}${group ? `?group=${group}` : ""}`,
    ),
  upload: (book: number, form: FormData) =>
    libraryRequest<void>(`projects/${book}/markdown-files`, "POST", form),
  remove: (book: number, name: string, sha: string) =>
    libraryRequest<void>(
      `projects/${book}/markdown-file?name=${encodeURIComponent(name)}&sha256=${sha}`,
      "DELETE",
    ),
  preview: (book: number, data: { files: string[]; group?: number }) =>
    libraryRequest<ExtractionPreview>(
      `projects/${book}/markdown-preview`,
      "POST",
      data,
    ),
  extract: (book: number, data: ExtractionInput & { files: string[] }) =>
    libraryRequest<{ group: number; text_ids: number[]; reused: boolean }>(
      `projects/${book}/markdown-import`,
      "POST",
      data,
    ),
};
