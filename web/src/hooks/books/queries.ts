import type { QueryClient } from "@tanstack/react-query";
export const libraryKeys = {
  root: (user: number) => ["library", user] as const,
  books: (user: number) => ["library", user, "books"] as const,
  collections: (user: number) => ["library", user, "collections"] as const,
  recent: (user: number) => ["library", user, "recent"] as const,
  content: (user: number, book: string | number, group?: number) =>
    ["library", user, "content", String(book), group ?? "default"] as const,
};
export async function refreshLibrary(client: QueryClient, user: number) {
  await client.invalidateQueries({ queryKey: libraryKeys.root(user) });
}
