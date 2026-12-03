"use client";
import { booksApi } from "@/api/books";

import { errorMessage } from "@/api/library";
import { ComposeIcon, ImageIcon } from "@/components/icons/NavigationIcons";
import { PrivateImage } from "@/components/PrivateImage";
import {
  ProjectCoverButton,
  ProjectCoverChange,
  ProjectCoverError,
  ProjectCoverPlaceholder,
  ProjectCoverRoot,
} from "@/theme/project";
import type { Project } from "@/types/library";
import Typography from "@mui/material/Typography";
import { useEffect, useRef, useState, type ChangeEvent } from "react";

export function ProjectCover({
  project,
  onChange,
  blocked = false,
  onBusy,
}: {
  project: Project;
  onChange: (project: Project) => void;
  blocked?: boolean;
  onBusy?: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    onBusy?.(pending);
    return () => onBusy?.(false);
  }, [pending, onBusy]);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) return;
    const form = new FormData();
    form.append("image", image);
    setPending(true);
    setError("");
    try {
      onChange(await booksApi.cover(project.id, form));
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  }

  return (
    <ProjectCoverRoot>
      <ProjectCoverButton
        aria-label={project.cover_url ? "Trocar capa" : "Adicionar capa"}
        aria-busy={pending}
        disabled={pending || blocked}
        onClick={() => input.current?.click()}
      >
        {project.cover_url ? (
          <>
            <PrivateImage
              src={project.cover_url}
              alt={`Capa de ${project.title}`}
            />
            <ProjectCoverChange className="cover-change">
              <ComposeIcon />
              <Typography variant="caption">
                {pending ? "Enviando…" : "Trocar capa"}
              </Typography>
            </ProjectCoverChange>
          </>
        ) : (
          <ProjectCoverPlaceholder>
            <ImageIcon />
            <Typography variant="caption">
              {pending ? "Enviando…" : "Adicionar capa"}
            </Typography>
          </ProjectCoverPlaceholder>
        )}
      </ProjectCoverButton>
      <input
        ref={input}
        type="file"
        aria-label="Arquivo de capa"
        accept="image/jpeg,image/png,image/webp"
        hidden
        disabled={pending || blocked}
        onChange={upload}
      />
      {error && <ProjectCoverError severity="error">{error}</ProjectCoverError>}
    </ProjectCoverRoot>
  );
}
