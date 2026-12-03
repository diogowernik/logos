"use client";
import { booksApi } from "@/api/books";

import { errorMessage } from "@/api/library";
import { BookSection } from "@/components/books/BookSection";
import {
  CopyIcon,
  DeleteIcon,
  ImageIcon,
  UploadIcon,
} from "@/components/icons/NavigationIcons";
import { PrivateImage } from "@/components/PrivateImage";
import {
  CompactActionButton,
  HeaderActions,
} from "@/components/ui/HeaderControls";
import { ProjectFileLink, ProjectFileRow } from "@/theme/project";
import type { Asset, Project } from "@/types/library";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";

export function ProjectFiles({
  project,
  assets,
  onChange,
  blocked = false,
  onBusy,
  expanded,
  onToggle,
}: {
  project: Project;
  assets: Asset[];
  onChange: (project: Project) => void;
  blocked?: boolean;
  onBusy?: (busy: boolean) => void;
  expanded?: boolean;
  onToggle?: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    onBusy?.(pending);
    return () => onBusy?.(false);
  }, [pending, onBusy]);

  async function chooseCover(id: string | null) {
    setPending(true);
    setError("");
    try {
      onChange(
        await booksApi.update(project.id, {
          cover: id,
        }),
      );
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPending(false);
    }
  }

  return (
    <BookSection
      title="Imagens e arquivos"
      expanded={expanded}
      onToggle={onToggle}
      actions={
        <HeaderActions>
          {project.cover && (
            <Button
              variant="text"
              disabled={pending || blocked}
              onClick={() => chooseCover(null)}
            >
              Remover capa
            </Button>
          )}
          <CompactActionButton
            label="Enviar arquivo (em planejamento)"
            disabled
          >
            <UploadIcon />
          </CompactActionButton>
        </HeaderActions>
      }
    >
      {!assets.length && (
        <Typography color="text.secondary">Nenhum arquivo enviado.</Typography>
      )}
      {error && <Alert severity="error">{error}</Alert>}
      {assets.map((asset) => (
        <ProjectFileRow key={asset.id}>
          {asset.mime_type.startsWith("image/") && (
            <PrivateImage src={asset.url} alt="" loading="lazy" />
          )}
          <ProjectFileLink
            component="a"
            href={asset.url}
            target="_blank"
            rel="noreferrer"
          >
            {asset.original_name}
          </ProjectFileLink>
          {project.cover === asset.id ? (
            <Typography variant="caption" color="text.secondary">
              Capa
            </Typography>
          ) : asset.mime_type.startsWith("image/") ? (
            <CompactActionButton
              label={`Usar ${asset.original_name} como capa`}
              disabled={pending || blocked}
              onClick={() => chooseCover(asset.id)}
            >
              <ImageIcon />
            </CompactActionButton>
          ) : null}
          <HeaderActions>
            <CompactActionButton
              label={`Copiar endereço de ${asset.original_name} (em planejamento)`}
              disabled
            >
              <CopyIcon />
            </CompactActionButton>
            <CompactActionButton
              label={`Excluir ${asset.original_name} (em planejamento)`}
              disabled
            >
              <DeleteIcon />
            </CompactActionButton>
          </HeaderActions>
        </ProjectFileRow>
      ))}
    </BookSection>
  );
}
