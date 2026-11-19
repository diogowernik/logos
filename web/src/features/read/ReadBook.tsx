"use client";
import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Alert from "@mui/material/Alert";
import type { Project, TextGroup, Text } from "@/features/library/types";
import { apiRequest } from "@/api/client";
import { ReadActions, ReadList, ReadRow, ReadRowLink } from "@/theme/read";
import { readBookPath, readTextPath } from "./paths";
import { ReadCopyButton } from "./ReadToolbar";
import { storedReading, type ReadingPlace } from "./storage";
import { HeaderActions } from "@/components/ui/HeaderControls";

export type ReadTextItem = Pick<Text, "id" | "title" | "position" | "parent">;

export function ReadBook({ project, group, groups, texts, markdown, userId }: {
  project: Project; group: TextGroup; groups: TextGroup[]; texts: ReadTextItem[]; markdown: string; userId: number;
}) {
  const router = useRouter();
  const [last, setLast] = useState<ReadingPlace | null>(null);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      const saved = storedReading(userId, project.id) ?? storedReading(userId);
      if (active) setLast(saved?.path.startsWith(`${readBookPath(project.slug)}/texts/`) ? saved : null);
    });
    return () => { active = false; };
  }, [userId, project.id, project.slug]);
  const [pending, startTransition] = useTransition();
  const chapters = texts.filter((text) => text.parent === null).sort((a, b) => a.position - b.position || a.id - b.id);
  async function chapterMarkdown(id: number) {
    const text = await apiRequest<Text>(`/api/library/texts/${id}/`);
    if (text.id !== id || text.project !== project.id || text.group !== group.id) throw new Error("Texto indisponível");
    return text.compiled_markdown ?? text.markdown;
  }
  return <Stack spacing={3}>
    <Button component={Link} href="/read" variant="text">Biblioteca</Button>
    <ReadActions>
      <Stack spacing={1}>
        <Typography component="h1" variant="h5">{project.title}</Typography>
        {project.subtitle && <Typography>{project.subtitle}</Typography>}
        {project.author && <Typography variant="body2" color="text.secondary">{project.author}</Typography>}
      </Stack>
      <ReadCopyButton markdown={markdown} label="Copiar todos os textos" />
    </ReadActions>
    {groups.length > 1 && <TextField select label="Versão" value={group.id} disabled={pending}
      onChange={(event) => startTransition(() => router.push(readBookPath(project.slug, Number(event.target.value))))}>
      {groups.map((item) => <MenuItem key={item.id} value={item.id}>{item.name}{item.is_default ? " · Principal" : ""}</MenuItem>)}
    </TextField>}
    {last && <Button variant="text" component={Link} href={last.path}>Continuar: {last.textTitle}</Button>}
    {!chapters.length && <Alert severity="info">Esta versão ainda não tem textos para leitura.</Alert>}
    <ReadList role="list" aria-label="Textos do livro">
      {chapters.map((text) => <ReadRow role="listitem" key={text.id}>
        <ReadRowLink as={Link} href={readTextPath(project.slug, text.id)}>
          <Typography component="span" variant="subtitle1"><strong>{text.title || "Sem título"}</strong></Typography>
        </ReadRowLink>
        <ReadCopyButton label={`Copiar ${text.title || "Sem título"}`} loadMarkdown={() => chapterMarkdown(text.id)} />
      </ReadRow>)}
    </ReadList>
    <HeaderActions><Button component={Link} href={`/projects/${project.slug}?group=${group.id}`} variant="text">Abrir no Work</Button></HeaderActions>
  </Stack>;
}
