"use client";
import { booksApi } from "@/api/books";
import { collectionsApi } from "@/api/collections";
import { errorMessage } from "@/api/library";
import { textsApi } from "@/api/texts";
import { useLibrary } from "@/context/LibraryContext";
import { useSession } from "@/context/SessionContext";
import {
  collectionLocation,
  libraryPath,
  projectLocation,
} from "@/navigation/resource-location";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { libraryKeys } from "./queries";
export function useWorkLibrary(
  collectionId: number | null,
  autofocus: boolean,
  createKind: "project" | "collection" | null,
) {
  const router = useRouter();
  const { projects, collections, loading, refresh } = useLibrary();
  const [searchOpen, setSearchOpen] = useState(autofocus);
  const [booksExpanded, setBooksExpanded] = useState(true);
  const [collectionsExpanded, setCollectionsExpanded] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState<"project" | "collection" | null>(
    createKind,
  );
  const [pending, setPending] = useState(false);
  const { id: user } = useSession();
  const loose = useQuery({
    queryKey: [...libraryKeys.root(user), "loose"],
    queryFn: textsApi.loose,
  });
  const texts = loose.data ?? [];
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get("title") ?? "");
    setPending(true);
    setError("");
    try {
      if (creating === "collection") {
        const collection = await collectionsApi.create({ title });
        await refresh();
        setCreating(null);
        router.push(collectionLocation(collection));
      } else {
        const project = await booksApi.create({
          title,
          collection: collectionId,
        });
        await refresh();
        setCreating(null);
        router.push(projectLocation(project));
      }
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  }

  const visible = projects.filter(
    (project) => collectionId === null || project.collection === collectionId,
  );
  const visibleTexts =
    collectionId === null
      ? texts
      : texts.filter((text) =>
          projects.some(
            (project) =>
              project.id === text.project &&
              project.collection === collectionId,
          ),
        );
  const selectedCollection = collections.find(
    (collection) => collection.id === collectionId,
  );
  const visibleCollections = collectionId === null ? collections : [];

  function closeCreate() {
    if (!pending) {
      setCreating(null);
      if (createKind)
        router.push(
          selectedCollection
            ? collectionLocation(selectedCollection)
            : libraryPath(),
        );
    }
  }
  return {
    projects,
    searchOpen,
    setSearchOpen,
    booksExpanded,
    setBooksExpanded,
    collectionsExpanded,
    setCollectionsExpanded,
    error: error || loose.error?.message || "",
    creating,
    setCreating,
    pending,
    loading,
    create,
    closeCreate,
    visible,
    visibleTexts,
    selectedCollection,
    visibleCollections,
  };
}
