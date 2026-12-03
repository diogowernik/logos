"use client";
import { booksApi } from "@/api/books";
import { collectionsApi } from "@/api/collections";
import { textsApi } from "@/api/texts";
import { useNavigation } from "@/context/NavigationContext";
import { useSession } from "@/context/SessionContext";
import { libraryKeys, refreshLibrary } from "@/hooks/books/queries";
import type { ProjectContent } from "@/types/library";
import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
export function useLibraryData() {
  const { id } = useSession();
  const client = useQueryClient();
  const { location } = useNavigation();
  const books = useQuery({
    queryKey: libraryKeys.books(id),
    queryFn: () => booksApi.list(),
  });
  const collections = useQuery({
    queryKey: libraryKeys.collections(id),
    queryFn: collectionsApi.list,
  });
  const recent = useQuery({
    queryKey: libraryKeys.recent(id),
    queryFn: textsApi.recent,
  });
  const [active, setActive] = useState<{
    project: number;
    text: number | null;
  } | null>(null);
  const [error, setError] = useState("");
  const projects = books.data ?? [];
  const contentQueries = useQueries({
    queries: projects.map((project) => {
      const context =
        location?.kind === "book"
          ? location
          : location?.kind === "text"
            ? location.book
            : null;
      const group = context?.slug === project.slug ? context.group : undefined;
      return {
        queryKey: libraryKeys.content(id, project.id, group),
        queryFn: () => booksApi.content(project.id, group),
        enabled: false,
      };
    }),
  });
  const contents = Object.fromEntries(
    contentQueries.flatMap((query, i) =>
      query.data ? [[projects[i].id, query.data]] : [],
    ),
  ) as Record<number, ProjectContent>;
  const refresh = useCallback(() => refreshLibrary(client, id), [client, id]);
  const loadContent = useCallback(
    async (book: number) => {
      await client.fetchQuery({
        queryKey: libraryKeys.content(id, book),
        queryFn: () => booksApi.content(book),
      });
    },
    [client, id],
  );
  return {
    projects,
    collections: collections.data ?? [],
    recent: recent.data ?? [],
    contents,
    active,
    setActive,
    loading: books.isPending || collections.isPending,
    error: error || books.error?.message || collections.error?.message || "",
    setError,
    refresh,
    loadContent,
  };
}
