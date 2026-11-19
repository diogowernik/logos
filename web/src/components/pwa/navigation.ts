import { readDestination } from "@/features/read/paths";
export const lastPageKey = (userId: number) => `books.pwa.lastPage.${userId}`;

// Remember only route paths, never queries, forms, API URLs or create operations.
export function resumablePage(path: string | null): string | null {
  if (path === "/") return path;
  if (!path) return null;
  if (readDestination(path)) return path;
  return /^\/(?:projects\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/read)?|collections\/[a-z0-9]+(?:-[a-z0-9]+)*|texts\/[1-9]\d*)$/.test(path)
    ? path : null;
}

export function resumeEndpoint(path: string): string | null {
  const readingText = /^\/read\/books\/[^/]+\/texts\/([1-9]\d*)$/.exec(resumablePage(path) ?? "");
  if (readingText) return `/api/library/texts/${readingText[1]}/`;
  const readingBook = /^\/read\/books\/([^/]+)$/.exec(resumablePage(path) ?? "");
  if (readingBook) return `/api/library/projects/${readingBook[1]}/`;
  const match = /^\/(projects|collections|texts)\/([^/]+)/.exec(resumablePage(path) ?? "");
  return match ? `/api/library/${match[1]}/${match[2]}/` : null;
}
