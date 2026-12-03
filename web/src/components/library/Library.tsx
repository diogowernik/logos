"use client";
import { BookSection } from "@/components/books/BookSection";
import {
  ComposeIcon,
  FilterIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/icons/NavigationIcons";
import { LibraryItem } from "@/components/library/LibraryItem";
import { LibrarySearch } from "@/components/library/LibrarySearch";
import { DataSection } from "@/components/ui/DataSection";
import {
  CompactActionButton,
  HeaderActions,
} from "@/components/ui/HeaderControls";
import { useShell } from "@/context/WorkLayoutContext";
import { useWorkLibrary } from "@/hooks/books/useWorkLibrary";
import { AppLink as Link } from "@/navigation/AppLink";
import {
  collectionLocation,
  newTextPath,
  projectLocation,
  textPath,
} from "@/navigation/resource-location";
import { LibraryEmptyActions, LibraryGrid } from "@/theme/library";
import { EditorWorkspace } from "@/theme/workspace";
import { textLocation } from "@/utils/text-location";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect } from "react";

export function Library({
  collectionId = null,
  autofocus = false,
  createKind = null,
}: {
  collectionId?: number | null;
  autofocus?: boolean;
  createKind?: "project" | "collection" | null;
}) {
  const {
    projects,
    searchOpen,
    setSearchOpen,
    booksExpanded,
    setBooksExpanded,
    collectionsExpanded,
    setCollectionsExpanded,
    error,
    creating,
    setCreating,
    pending,
    loading,
    create,
    closeCreate,
    visible,
    visibleTexts,
    selectedCollection,
    visibleCollections,
  } = useWorkLibrary(collectionId, autofocus, createKind);
  const { setRightContext } = useShell();
  useEffect(() => {
    setRightContext({ key: "library", defaultOpen: false });
    return () => setRightContext(null);
  }, [setRightContext]);

  return (
    <EditorWorkspace editing={false} bookWorkspace spacing={2}>
      <BookSection
        title={selectedCollection?.title ?? "Biblioteca"}
        expanded={booksExpanded}
        onToggle={() => setBooksExpanded(!booksExpanded)}
        actions={
          <HeaderActions>
            <CompactActionButton
              label="Buscar na biblioteca"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon />
            </CompactActionButton>
            <CompactActionButton
              label="Criar projeto"
              onClick={() => setCreating("project")}
            >
              <ComposeIcon />
            </CompactActionButton>
            <CompactActionButton label="Filtros (em planejamento)" disabled>
              <FilterIcon />
            </CompactActionButton>
          </HeaderActions>
        }
      >
        {error && !creating && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <Stack spacing={2}>
          {selectedCollection?.description && (
            <Typography color="text.secondary">
              {selectedCollection.description}
            </Typography>
          )}
          {loading ? (
            <Typography color="text.secondary">
              Carregando biblioteca…
            </Typography>
          ) : (
            <>
              {visible.length > 0 && (
                <LibraryGrid>
                  {visible.map((project) => (
                    <LibraryItem
                      key={`project-${project.id}`}
                      href={projectLocation(project)}
                      title={project.title}
                      coverUrl={project.cover_url}
                    />
                  ))}
                </LibraryGrid>
              )}
              {visibleTexts.length > 0 && (
                <DataSection title="Textos soltos">
                  <List disablePadding>
                    {visibleTexts.map((text) => (
                      <ListItemButton
                        component={Link}
                        key={text.id}
                        href={textPath(text.id)}
                      >
                        <ListItemText
                          primary={text.title || "Sem título"}
                          secondary={textLocation(text)}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </DataSection>
              )}
              {!visible.length &&
                !visibleCollections.length &&
                !visibleTexts.length && (
                  <Box sx={{ py: 5, textAlign: "center" }}>
                    <Typography
                      aria-hidden="true"
                      sx={{ fontSize: 40, color: "text.secondary" }}
                    >
                      ¶
                    </Typography>
                    <Typography component="h2" variant="h6">
                      Seu próximo texto começa aqui
                    </Typography>
                    <>
                      <LibraryEmptyActions>
                        <Button
                          component={Link}
                          href={newTextPath()}
                          startIcon={<ComposeIcon />}
                        >
                          Novo texto
                        </Button>
                        <Button
                          startIcon={<PlusIcon />}
                          onClick={() => setCreating("project")}
                        >
                          Criar projeto
                        </Button>
                      </LibraryEmptyActions>
                    </>
                  </Box>
                )}
            </>
          )}
        </Stack>
      </BookSection>
      {collectionId === null && (
        <BookSection
          title="Coleções"
          expanded={collectionsExpanded}
          onToggle={() => setCollectionsExpanded(!collectionsExpanded)}
          actions={
            <HeaderActions>
              <CompactActionButton
                label="Criar coleção"
                onClick={() => setCreating("collection")}
              >
                <PlusIcon />
              </CompactActionButton>
            </HeaderActions>
          }
        >
          <LibraryGrid>
            {visibleCollections.map((collection) => (
              <LibraryItem
                key={collection.id}
                href={collectionLocation(collection)}
                title={collection.title}
                collection
                coverUrl={
                  projects.find(
                    (project) => project.collection === collection.id,
                  )?.cover_url
                }
              />
            ))}
          </LibraryGrid>
        </BookSection>
      )}
      <LibrarySearch
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        collectionId={collectionId}
      />
      <Dialog
        open={Boolean(creating)}
        onClose={closeCreate}
        aria-labelledby="create-heading"
      >
        <DialogTitle id="create-heading">
          {creating === "project" ? "Novo projeto" : "Nova coleção"}
        </DialogTitle>
        <Box component="form" onSubmit={create}>
          <DialogContent>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                id="new-title"
                name="title"
                label="Título"
                autoFocus
                required={creating === "collection"}
                placeholder={
                  creating === "project" ? "Sem título" : "Nome da coleção"
                }
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button type="button" disabled={pending} onClick={closeCreate}>
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={pending}>
              {pending ? "Criando…" : "Criar"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </EditorWorkspace>
  );
}
