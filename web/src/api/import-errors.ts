import type { ImportDiagnostic } from "@/types/imports";
import { ApiError } from "./client";
export function importDiagnostic(value: unknown): ImportDiagnostic | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<ImportDiagnostic>;
  return typeof candidate.copy_text === "string" &&
    typeof candidate.message === "string"
    ? (candidate as ImportDiagnostic)
    : null;
}
export function diagnosticFromError(error: unknown) {
  if (
    !(error instanceof ApiError) ||
    !error.payload ||
    typeof error.payload !== "object"
  )
    return null;
  return importDiagnostic(
    (error.payload as { diagnostic?: unknown }).diagnostic,
  );
}
