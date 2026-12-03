"use client";
import { booksApi } from "@/api/books";
import { textsApi } from "@/api/texts";
import { useSession } from "@/context/SessionContext";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { libraryKeys } from "./queries";
export function useLibrarySearch(query: string, open: boolean) {
  const { id } = useSession();
  const [debounced, setDebounced] = useState(query);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 250);
    return () => clearTimeout(timer);
  }, [query]);
  const result = useQuery({
    queryKey: [...libraryKeys.root(id), "search", debounced],
    enabled: open && Boolean(debounced),
    queryFn: async () => {
      const [projects, texts] = await Promise.all([
        booksApi.list(debounced),
        textsApi.search(debounced),
      ]);
      return { query: debounced, projects, texts };
    },
  });
  return {
    current: debounced === query ? result.data : null,
    searching: Boolean(query) && (debounced !== query || result.isPending),
    error: result.error?.message,
  };
}
