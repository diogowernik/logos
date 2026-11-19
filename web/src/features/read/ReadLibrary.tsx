"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import { HeaderActionButton } from "@/components/HeaderActionButton";
import { FilterIcon } from "@/components/icons/NavigationIcons";
import { apiRequest } from "@/api/client";
import { ReadHeaderAction } from "./ReadHeaderSlot";
import { ReadCopyButton } from "./ReadToolbar";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Alert from "@mui/material/Alert";
import type { Collection, Project } from "@/features/library/types";
import { ReadList, ReadRow, ReadRowLink } from "@/theme/read";
import { FavoriteIcon } from "./ReadIcons";
import { readBookPath } from "./paths";
import { favoritesKey, storedFavorites } from "./storage";

const searchable = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("pt-BR");

export function ReadLibrary({ projects, collections, userId }: { projects: Project[]; collections: Collection[]; userId: number }) {
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) { setFavorites(storedFavorites(userId)); }
    });
    return () => { active = false; };
  }, [userId]);
  function toggleFavorite(id: number) {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
    setFavorites(next);
    try { localStorage.setItem(favoritesKey(userId), JSON.stringify(next)); }
    catch { setStorageError(true); }
  }
  const books = projects.filter((project) => !project.is_inbox);
  const term = searchable(search.trim());
  const visible = books.filter((project) => (collection === "all" || String(project.collection) === collection)
    && [project.title, project.subtitle, project.author].some((value) => searchable(value).includes(term)))
    .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
  const favoriteBooks = visible.filter((book) => favorites.includes(book.id));
  async function bookMarkdown(project: Project) {
    const result = await apiRequest<{ markdown: string }>(`/api/library/groups/${project.default_group}/markdown/`);
    return result.markdown;
  }
  function bookList(items: Project[], label: string) {
    return <ReadList role="list" aria-label={label}>{items.map((project) => <ReadRow role="listitem" key={project.id} data-favorite={favorites.includes(project.id)}>
      <ReadRowLink as={Link} href={readBookPath(project.slug)}>
        <Typography variant="subtitle1" component="span"><strong>{project.title}</strong></Typography>
        {project.author && <Typography variant="body2" color="text.secondary">{project.author}</Typography>}
      </ReadRowLink>
      <ReadCopyButton label={`Copiar ${project.title}`} loadMarkdown={() => bookMarkdown(project)} />
      <Tooltip title={favorites.includes(project.id) ? "Remover dos favoritos" : "Favoritar livro"}>
        <IconButton aria-label={`${favorites.includes(project.id) ? "Remover dos favoritos" : "Favoritar"}: ${project.title}`}
          aria-pressed={favorites.includes(project.id)} color={favorites.includes(project.id) ? "primary" : "default"} onClick={() => toggleFavorite(project.id)}>
          <FavoriteIcon filled={favorites.includes(project.id)} />
        </IconButton>
      </Tooltip>
    </ReadRow>)}</ReadList>;
  }
  return <Stack spacing={3}>
    <Typography component="h1" variant="h5">Biblioteca</Typography>
    <ReadHeaderAction>
      <HeaderActionButton label="Filtrar" actionLabel="Filtrar biblioteca" icon={<FilterIcon />}
        controls="read-library-filters" expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)} />
    </ReadHeaderAction>
    {filtersOpen && <Stack id="read-library-filters" component="section" aria-label="Filtros da biblioteca" spacing={2}>
        <TextField autoFocus label="Buscar livro ou autor" value={search} onChange={(event) => setSearch(event.target.value)} type="search" fullWidth />
        {collections.length > 0 && <TextField select label="Coleção" value={collection} onChange={(event) => setCollection(event.target.value)} fullWidth>
          <MenuItem value="all">Todas as coleções</MenuItem>
          {collections.map((item) => <MenuItem key={item.id} value={String(item.id)}>{item.title}</MenuItem>)}
          <MenuItem value="null">Sem coleção</MenuItem>
        </TextField>}
        <Button variant="text" onClick={() => { setSearch(""); setCollection("all"); }}>Limpar filtros</Button>
    </Stack>}
    {storageError && <Alert severity="warning" onClose={() => setStorageError(false)}>Os favoritos funcionam nesta sessão, mas não foi possível salvá-los neste dispositivo.</Alert>}
    {favoriteBooks.length > 0 && <Stack component="section" spacing={1} aria-label="Favoritos">
      <Typography component="h2" variant="h6">Favoritos</Typography>{bookList(favoriteBooks, "Livros favoritos")}
    </Stack>}
    {!visible.length && <Alert severity="info">{books.length ? "Nenhum livro encontrado com esses filtros." : "Nenhum livro disponível para leitura."}</Alert>}
    <Stack component="section" spacing={1}>
      {favoriteBooks.length > 0 && <Typography component="h2" variant="h6">Todos os livros</Typography>}
      {bookList(visible, "Livros para leitura")}
    </Stack>
  </Stack>;
}
