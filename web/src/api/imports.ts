import type {
  EpubImportJob,
  EpubSource,
  ExtractionInput,
  ExtractionPreview,
  ExtractionResult,
} from "@/types/imports";
import { libraryRequest } from "./library";
export const importsApi = {
  upload: (book: number, form: FormData) =>
    libraryRequest<EpubImportJob>(`projects/${book}/imports`, "POST", form),
  link: (book: number, data: { name: string; sha256: string }) =>
    libraryRequest<EpubImportJob>(`projects/${book}/link-epub`, "POST", data),
  get: (id: string) => libraryRequest<EpubImportJob>(`epub-imports/${id}`),
  clean: (id: string, data: { sections: string[] }) =>
    libraryRequest<EpubImportJob>(`epub-imports/${id}/clean`, "POST", data),
  preview: (id: string, source: EpubSource, group?: string | number) =>
    libraryRequest<ExtractionPreview>(
      `epub-imports/${id}/preview?source=${source}${group === undefined || group === "new" ? "" : `&group=${group}`}`,
    ),
  extract: (id: string, data: ExtractionInput & { source: EpubSource }) =>
    libraryRequest<ExtractionResult>(
      `epub-imports/${id}/extract`,
      "POST",
      data,
    ),
  section: (id: string, href: string) =>
    libraryRequest<{ markdown: string }>(
      `epub-imports/${id}/section?href=${encodeURIComponent(href)}`,
    ),
};
