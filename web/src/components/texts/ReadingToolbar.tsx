"use client";
import { CopyIcon, RefreshIcon } from "@/components/icons/NavigationIcons";
import { FontSizeIcon } from "@/components/icons/ReadingIcons";
import { HeaderActions } from "@/components/ui/HeaderControls";
import {
  DEFAULT_FONT_SCALE,
  MAX_FONT_SCALE,
  MIN_FONT_SCALE,
} from "@/utils/reading-storage";
import Alert from "@mui/material/Alert";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import Tooltip from "@mui/material/Tooltip";
import { useState } from "react";

export function ReadCopyButton({
  markdown,
  loadMarkdown,
  label = "Copiar Markdown",
}: {
  markdown?: string;
  loadMarkdown?: () => Promise<string>;
  label?: string;
}) {
  const [result, setResult] = useState<"copied" | "error" | null>(null);
  const [pending, setPending] = useState(false);
  async function copy() {
    if (pending) return;
    setPending(true);
    try {
      const content = loadMarkdown ? await loadMarkdown() : (markdown ?? "");
      await navigator.clipboard.writeText(content);
      setResult("copied");
    } catch {
      setResult("error");
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <Tooltip title={label}>
        <span>
          <IconButton
            aria-label={label}
            onClick={() => void copy()}
            disabled={pending || (!loadMarkdown && !markdown?.trim())}
          >
            <CopyIcon />
          </IconButton>
        </span>
      </Tooltip>
      <Snackbar
        open={Boolean(result)}
        autoHideDuration={result === "copied" ? 3000 : null}
        onClose={() => setResult(null)}
      >
        <Alert
          role="status"
          severity={result === "copied" ? "success" : "warning"}
          onClose={() => setResult(null)}
        >
          {result === "copied"
            ? "Markdown copiado."
            : "Não foi possível copiar. Abra o texto para selecionar e copiar manualmente."}
        </Alert>
      </Snackbar>
    </>
  );
}

export function ReadFontControls({
  scale,
  onChange,
}: {
  scale: number;
  onChange: (value: number) => void;
}) {
  return (
    <HeaderActions role="group" aria-label="Tamanho do texto">
      <Tooltip title="Diminuir texto">
        <span>
          <IconButton
            aria-label="Diminuir texto"
            disabled={scale <= MIN_FONT_SCALE}
            onClick={() => onChange(Math.max(MIN_FONT_SCALE, scale - 5))}
          >
            <FontSizeIcon increase={false} />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Restaurar tamanho do texto">
        <span>
          <IconButton
            aria-label="Restaurar tamanho do texto"
            disabled={scale === DEFAULT_FONT_SCALE}
            onClick={() => onChange(DEFAULT_FONT_SCALE)}
          >
            <RefreshIcon />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title="Aumentar texto">
        <span>
          <IconButton
            aria-label="Aumentar texto"
            disabled={scale >= MAX_FONT_SCALE}
            onClick={() => onChange(Math.min(MAX_FONT_SCALE, scale + 5))}
          >
            <FontSizeIcon increase />
          </IconButton>
        </span>
      </Tooltip>
    </HeaderActions>
  );
}
