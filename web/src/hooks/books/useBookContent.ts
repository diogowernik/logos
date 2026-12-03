"use client";
import { booksApi } from "@/api/books";
import { useSession } from "@/context/SessionContext";
import type { ProjectContent } from "@/types/library";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { libraryKeys } from "./queries";
export function useBookContent(
  book: string,
  initialGroup?: number,
  initialContent?: ProjectContent,
) {
  const { id: user } = useSession();
  const client = useQueryClient();
  const [group, setGroup] = useState(initialGroup);
  const key = libraryKeys.content(user, book, group);
  const query = useQuery({
    queryKey: key,
    queryFn: () => booksApi.content(book, group),
    initialData:
      initialContent?.group.id === group ? initialContent : undefined,
  });
  function setData(
    value:
      | ProjectContent
      | null
      | ((current: ProjectContent | null) => ProjectContent | null),
  ) {
    const content =
      typeof value === "function" ? value(query.data ?? null) : value;
    if (!content) return;
    client.setQueryData(
      libraryKeys.content(user, book, content.group.id),
      content,
    );
    if (content.group.is_default)
      client.setQueryData(libraryKeys.content(user, book), content);
    setGroup(content.group.id);
  }
  async function load(nextGroup?: number) {
    const content = await client.fetchQuery({
      queryKey: libraryKeys.content(user, book, nextGroup),
      queryFn: () => booksApi.content(book, nextGroup),
      staleTime: 0,
    });
    setData(content);
    return content;
  }
  return { data: query.data ?? null, error: query.error, setData, load };
}
