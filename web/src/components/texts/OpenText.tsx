"use client";
import { booksApi } from "@/api/books";
import { errorMessage } from "@/api/library";
import { textsApi } from "@/api/texts";
import { WorkBook } from "@/components/books/WorkBook";
import { AppLink as Link } from "@/navigation/AppLink";
import { libraryPath } from "@/navigation/resource-location";
import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";

export function OpenText({ textId }: { textId?: string }) {
  const [projectId, setProjectId] = useState<number | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const id = textId
          ? (await textsApi.get(textId)).project
          : (await booksApi.inbox()).id;
        if (active) setProjectId(id);
      } catch (reason) {
        if (active) setError(errorMessage(reason));
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [textId]);
  if (projectId === null)
    return (
      <section>
        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <Typography>Abrindo texto…</Typography>
        )}
        {error && <Link href={libraryPath()}>Biblioteca</Link>}
      </section>
    );
  return (
    <WorkBook
      key={`${projectId}-${textId ?? "new"}-new`}
      projectId={String(projectId)}
      initialView={textId ? "text" : "new"}
      initialTextId={textId ? Number(textId) : undefined}
    />
  );
}
