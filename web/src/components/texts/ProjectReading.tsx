"use client";

import { Markdown } from "@/components/Markdown";
import { useShell } from "@/context/WorkLayoutContext";
import { PreviewDocument } from "@/theme/workspace";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import type { ReadingDocument } from "@/types/sources";

export function ProjectReading({
  document,
}: {
  document: ReadingDocument | null;
}) {
  const { rightHost, rightOpen, setRightOpen } = useShell();
  const previous = useRef<ReadingDocument | null>(null);
  useEffect(() => {
    if (document || previous.current) setRightOpen(Boolean(document));
    previous.current = document;
  }, [document, setRightOpen]);
  if (!document || !rightOpen || !rightHost) return null;
  return createPortal(
    <PreviewDocument
      component="article"
      aria-label={`Leitura de ${document.name}`}
    >
      <Markdown content={document.markdown} />
    </PreviewDocument>,
    rightHost,
  );
}
