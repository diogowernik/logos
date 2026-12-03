"use client";
import { sourcesApi } from "@/api/sources";
import { useSession } from "@/context/SessionContext";
import { libraryKeys } from "@/hooks/books/queries";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

export function useSourceFolder(
  projectId: number,
  kind: "markdown" | "epub",
  onBusy: (busy: boolean) => void,
  groupId?: number,
) {
  const { id: user } = useSession();
  const client = useQueryClient();
  const queryKey = [
    ...libraryKeys.root(user),
    "sources",
    projectId,
    kind,
    groupId ?? "all",
  ];
  const query = useQuery({
    queryKey,
    queryFn: () => sourcesApi.list(projectId, kind, groupId),
    retry: false,
  });
  const files = query.data ?? [];
  const loading = query.isPending;
  const [pending, setPending] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState("");
  const mounted = useRef(false);
  const running = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function refresh() {
    await client.fetchQuery({
      queryKey,
      queryFn: () => sourcesApi.list(projectId, kind, groupId),
      staleTime: 0,
    });
  }
  useEffect(() => {
    onBusy(Boolean(pending));
    return () => onBusy(false);
  }, [pending, onBusy]);
  async function run(label: string, action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setPending(label);
    setError(null);
    setNotice("");
    try {
      await action();
    } catch (reason) {
      if (mounted.current) setError(reason);
    } finally {
      running.current = false;
      if (mounted.current) setPending("");
    }
  }
  function notify(message: string) {
    if (mounted.current) setNotice(message);
  }
  return {
    files,
    loading,
    pending,
    error: error ?? query.error,
    setError,
    notice,
    notify,
    mounted,
    refresh,
    run,
  };
}
