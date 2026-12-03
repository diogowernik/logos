"use client";
import {
  CloseIcon,
  ComposeIcon,
  FolderIcon,
} from "@/components/icons/NavigationIcons";
import { CompactActionButton } from "@/components/ui/HeaderControls";
import { useLibrary } from "@/context/LibraryContext";
import { useLibrarySearch } from "@/hooks/books/useLibrarySearch";
import { AppLink as Link } from "@/navigation/AppLink";
import { projectLocation, textPath } from "@/navigation/resource-location";
import {
  LibrarySearchContent,
  LibrarySearchField,
  LibrarySearchGroup,
  LibrarySearchTitle,
} from "@/theme/library";
import { textLocation } from "@/utils/text-location";
import Alert from "@mui/material/Alert";
import Dialog from "@mui/material/Dialog";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import { useState } from "react";

export function LibrarySearch({
  open,
  onClose,
  collectionId,
}: {
  open: boolean;
  onClose: () => void;
  collectionId: number | null;
}) {
  const library = useLibrary();
  const [search, setSearch] = useState("");
  const query = search.trim();
  const { current, searching, error } = useLibrarySearch(query, open);
  const projects = (current?.projects ?? []).filter(
    (project) => collectionId === null || project.collection === collectionId,
  );
  const texts = (query ? (current?.texts ?? []) : library.recent).filter(
    (text) =>
      collectionId === null ||
      library.projects.some(
        (project) =>
          project.id === text.project && project.collection === collectionId,
      ),
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="library-search-title"
    >
      <LibrarySearchTitle id="library-search-heading">
        <span id="library-search-title">Buscar na biblioteca</span>
        <CompactActionButton label="Fechar busca" onClick={onClose}>
          <CloseIcon />
        </CompactActionButton>
      </LibrarySearchTitle>
      <LibrarySearchContent>
        <LibrarySearchField
          autoFocus
          fullWidth
          type="search"
          placeholder="Buscar projetos e textos…"
          slotProps={{
            htmlInput: { "aria-label": "Buscar projetos e textos" },
          }}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {searching ? (
          <Typography role="status" color="text.secondary">
            Buscando…
          </Typography>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <>
            {projects.length > 0 && (
              <List
                disablePadding
                aria-label="Projetos encontrados"
                subheader={<LibrarySearchGroup>Projetos</LibrarySearchGroup>}
              >
                {projects.map((project) => (
                  <ListItemButton
                    key={project.id}
                    component={Link}
                    href={projectLocation(project)}
                    onClick={onClose}
                  >
                    <ListItemIcon>
                      <FolderIcon />
                    </ListItemIcon>
                    <ListItemText primary={project.title || "Sem título"} />
                  </ListItemButton>
                ))}
              </List>
            )}
            {texts.length > 0 && (
              <List
                disablePadding
                aria-label={query ? "Textos encontrados" : "Textos recentes"}
                subheader={
                  <LibrarySearchGroup>
                    {query ? "Textos" : "Recentes"}
                  </LibrarySearchGroup>
                }
              >
                {texts.map((text) => (
                  <ListItemButton
                    key={text.id}
                    component={Link}
                    href={textPath(text.id)}
                    onClick={onClose}
                  >
                    <ListItemIcon>
                      <ComposeIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary={text.title || "Sem título"}
                      secondary={textLocation(text)}
                    />
                  </ListItemButton>
                ))}
              </List>
            )}
            {query && !projects.length && !texts.length && (
              <Typography role="status" color="text.secondary">
                Nenhum resultado encontrado
              </Typography>
            )}
          </>
        )}
      </LibrarySearchContent>
    </Dialog>
  );
}
