"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import Drawer from "@mui/material/Drawer";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import { Markdown } from "@/components/Markdown";
import type { Project, Text, TextGroup } from "@/features/library/types";
import { ReadActions, ReadArticle, ReadPager, ReadTocDrawer } from "@/theme/read";
import { ReadCopyButton, ReadFontControls } from "./ReadToolbar";
import { readBookPath, readTextPath } from "./paths";
import { DEFAULT_FONT_SCALE, sizeKey, storedFontScale } from "./storage";
import { useReadingPlace } from "./useReadingPlace";
import type { ReadTextItem } from "./ReadBook";
import { HeaderActions } from "@/components/ui/HeaderControls";

export function ReadText({ project, text, group, texts, userId }: {
  project: Project; text: Text; group: TextGroup; texts: ReadTextItem[]; userId: number;
}) {
  const [tocOpen, setTocOpen] = useState(false);
  const [scale, setScale] = useState(DEFAULT_FONT_SCALE);
  const article = useRef<HTMLElement>(null);
  const chapters = texts.filter((item) => item.parent === null).sort((a, b) => a.position - b.position || a.id - b.id);
  const index = chapters.findIndex((item) => item.id === (text.parent ?? text.id));
  const previous = chapters[index - 1];
  const next = chapters[index + 1];
  useReadingPlace(article, userId, text.id, {
    path: readTextPath(project.slug, text.id), bookTitle: project.title, textTitle: text.title || "Sem título",
  }, project.id);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active) setScale(storedFontScale(userId)); });
    return () => { active = false; };
  }, [userId]);
  function changeScale(value: number) {
    setScale(value);
    try { localStorage.setItem(sizeKey(userId), String(value)); }
    catch { /* The setting still works for this session. */ }
  }
  return <Stack spacing={3}>
    <ReadActions>
      <Button variant="text" component={Link} href={readBookPath(project.slug, group.id)}>Voltar ao livro</Button>
      <HeaderActions>
        <Button variant="text" onClick={() => setTocOpen(true)}>Sumário</Button>
        <ReadCopyButton markdown={text.compiled_markdown ?? text.markdown} />
      </HeaderActions>
    </ReadActions>
    <ReadActions>
      <Typography variant="caption" color="text.secondary">Tamanho do texto</Typography>
      <ReadFontControls scale={scale} onChange={changeScale} />
    </ReadActions>
    <Divider />
    <Stack spacing={1}>
      <Typography variant="body2" color="text.secondary">{project.title}</Typography>
      <Typography component="h1" variant="h5">{text.title || "Sem título"}</Typography>
    </Stack>
    <ReadArticle ref={article} data-scale={scale} aria-label={`Texto: ${text.title || "Sem título"}`}>
      {text.markdown.trim() ? <Markdown content={text.compiled_markdown ?? text.markdown} /> : <Typography>Este texto está vazio.</Typography>}
    </ReadArticle>
    <Divider />
    <ReadPager component="nav" aria-label="Navegar entre textos">
      <Button component={Link} variant="text" href={previous ? readTextPath(project.slug, previous.id) : "#"} disabled={!previous}>
        {previous ? `Anterior · ${previous.title || "Sem título"}` : "Anterior"}
      </Button>
      <Button component={Link} variant="text" href={next ? readTextPath(project.slug, next.id) : "#"} disabled={!next}>
        {next ? `Próximo · ${next.title || "Sem título"}` : "Próximo"}
      </Button>
    </ReadPager>
    <HeaderActions><Button component={Link} variant="text" href={`/texts/${text.id}`}>Abrir no Work</Button></HeaderActions>
    <Drawer anchor="left" open={tocOpen} onClose={() => setTocOpen(false)} slotProps={{ paper: { "aria-label": "Sumário" } }}>
      <ReadTocDrawer><Stack spacing={2}>
        <ReadActions><Typography component="h2" variant="h6">Sumário</Typography><Button variant="text" onClick={() => setTocOpen(false)}>Fechar sumário</Button></ReadActions>
        <Typography>{project.title}</Typography><Typography variant="body2" color="text.secondary">{group.name}</Typography>
        <List component="nav" aria-label="Sumário do livro">{chapters.map((item) => <ListItemButton key={item.id} component={Link}
          href={readTextPath(project.slug, item.id)} selected={item.id === (text.parent ?? text.id)}
          aria-current={item.id === text.id ? "page" : undefined} onClick={() => setTocOpen(false)}>
          <Typography>{item.title || "Sem título"}</Typography>
        </ListItemButton>)}</List>
      </Stack></ReadTocDrawer>
    </Drawer>
  </Stack>;
}
