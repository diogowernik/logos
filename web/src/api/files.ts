import { downloadRequest } from "./client";
export function downloadFile(url: string, signal?: AbortSignal) {
  return downloadRequest(url, { signal });
}
