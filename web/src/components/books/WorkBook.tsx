"use client";
import { ProjectOverview } from "@/components/books/ProjectOverview";
import {
  CopyIcon,
  SaveIcon,
  SidebarIcon,
} from "@/components/icons/NavigationIcons";
import { Markdown } from "@/components/Markdown";
import { ActionMenu, DestructiveMenuItem } from "@/components/ui/ActionMenu";
import {
  CompactActionButton,
  HeaderActions,
} from "@/components/ui/HeaderControls";
import { useShell } from "@/context/WorkLayoutContext";
import { useBookWorkspace } from "@/hooks/books/useBookWorkspace";
import { AppLink as Link } from "@/navigation/AppLink";
import { libraryPath } from "@/navigation/resource-location";
import {
  EditorBody,
  EditorFooter,
  EditorHeader,
  EditorPaper,
  EditorStatus,
  EditorTitle,
  EditorWordCount,
  EditorWorkspace,
  MarkdownInput,
  PreviewDocument,
} from "@/theme/workspace";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export function WorkBook({
  projectId,
  initialView = "overview",
  initialTextId,
  initialContent,
}: {
  projectId: string;
  initialView?: "overview" | "text" | "new";
  initialTextId?: number;
  initialContent?: import("@/types/library").ProjectContent;
}) {
  const editor = useBookWorkspace({
    projectId,
    initialView,
    initialTextId,
    initialContent,
  });
  const {
    data,
    selected,
    title,
    setTitle,
    body,
    setBody,
    view,
    error,
    notice,
    pending,
    properties,
    setProperties,
    moving,
    setMoving,
    dirty,
    projects,
    collections,
    save,
    copy,
    textAction,
    projectAction,
    saveProperties,
    move,
  } = editor;
  const {
    rightOpen: previewOpen,
    setRightOpen: setPreviewOpen,
    rightHost: previewHost,
    setRightContext,
  } = useShell();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const canPreview = Boolean(data) && view === "text";
  useEffect(() => {
    if (view !== "overview") return;
    setRightContext({ key: `book-${projectId}`, defaultOpen: false });
    return () => setRightContext(null);
  }, [view, projectId, setRightContext]);
  if (!data)
    return (
      <Stack spacing={2}>
        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <Typography>Carregando projeto…</Typography>
        )}
        <Button component={Link} href={libraryPath()}>
          Voltar à biblioteca
        </Button>
      </Stack>
    );
  const project = data.project;

  const projectMenu = !project.is_inbox && (
    <ActionMenu label="Opções do projeto">
      {view !== "overview" && (
        <MenuItem onClick={() => setProperties(true)}>Editar projeto</MenuItem>
      )}
      <MenuItem disabled={pending} onClick={() => projectAction("duplicate")}>
        Duplicar projeto
      </MenuItem>
      <DestructiveMenuItem
        disabled={pending}
        onClick={() => projectAction("delete")}
      >
        Excluir projeto
      </DestructiveMenuItem>
    </ActionMenu>
  );

  return (
    <EditorWorkspace
      bookWorkspace={view === "overview"}
      editing={view === "text"}
      spacing={2}
    >
      {error && !properties && !moving && (
        <Alert severity="error">{error}</Alert>
      )}
      {view === "overview" && (
        <ProjectOverview
          key={project.id}
          editor={editor}
          actions={projectMenu}
        />
      )}
      {view === "text" && (
        <EditorPaper
          component="section"
          variant="outlined"
          className="text-editor-paper"
        >
          <EditorHeader
            slotProps={{ title: { component: "h2", variant: "h6" } }}
            title={
              <EditorTitle
                inputProps={{ "aria-label": "Título do texto" }}
                placeholder="Título do texto"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                disabled={pending}
              />
            }
            action={
              <HeaderActions>
                <EditorStatus
                  variant="caption"
                  color="text.secondary"
                  role="status"
                >
                  {pending
                    ? "Salvando…"
                    : dirty
                      ? "Alterações não salvas"
                      : notice}
                </EditorStatus>
                <CompactActionButton
                  label="Copiar Markdown"
                  onClick={() => copy(body)}
                >
                  <CopyIcon />
                </CompactActionButton>
                <IconButton
                  aria-label={
                    previewOpen ? "Ocultar preview" : "Mostrar preview"
                  }
                  title={previewOpen ? "Ocultar preview" : "Mostrar preview"}
                  aria-expanded={previewOpen}
                  aria-controls="app-right-panel"
                  onClick={() => setPreviewOpen(!previewOpen)}
                >
                  <SidebarIcon side="right" />
                </IconButton>
                <Divider orientation="vertical" flexItem />
                <CompactActionButton
                  label="Salvar"
                  onClick={() => void save().catch(() => {})}
                  disabled={pending}
                >
                  <SaveIcon />
                </CompactActionButton>
                {projectMenu}
              </HeaderActions>
            }
          />
          <EditorBody>
            {selected?.parent && (
              <Typography variant="caption" color="text.secondary">
                Variação
              </Typography>
            )}
            <MarkdownInput
              multiline
              inputComponent="textarea"
              fullWidth
              inputRef={textarea}
              inputProps={{ "aria-label": "Conteúdo Markdown" }}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Escreva ou cole seu Markdown aqui…"
              disabled={pending}
              onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === "s") {
                  event.preventDefault();
                  void save();
                }
              }}
            />
          </EditorBody>
          <EditorFooter>
            <EditorWordCount variant="caption" color="text.secondary">
              {body.trim() ? body.trim().split(/\s+/).length : 0} palavras
            </EditorWordCount>
            {selected && (
              <ActionMenu label="Opções do texto">
                <MenuItem
                  disabled={pending}
                  onClick={() => textAction("duplicate")}
                >
                  Duplicar como variação
                </MenuItem>
                {selected.parent && (
                  <MenuItem
                    disabled={pending}
                    onClick={() => textAction("promote")}
                  >
                    Mover para lista principal
                  </MenuItem>
                )}
                <MenuItem disabled={pending} onClick={() => setMoving(true)}>
                  {project.is_inbox ? "Adicionar ao projeto…" : "Mover para…"}
                </MenuItem>
                <DestructiveMenuItem
                  disabled={pending}
                  onClick={() => textAction("delete")}
                >
                  Excluir texto
                </DestructiveMenuItem>
              </ActionMenu>
            )}
          </EditorFooter>
        </EditorPaper>
      )}
      {canPreview &&
        previewOpen &&
        previewHost &&
        createPortal(
          <PreviewDocument component="article" aria-label="Texto renderizado">
            <Markdown content={body} />
          </PreviewDocument>,
          previewHost,
        )}
      <Dialog
        open={properties}
        onClose={() => {
          if (!pending) setProperties(false);
        }}
        aria-labelledby="properties-heading"
      >
        <DialogTitle id="properties-heading">Editar projeto</DialogTitle>
        <Box component="form" onSubmit={saveProperties}>
          <DialogContent>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                id="project-title"
                name="title"
                label="Título"
                defaultValue={project.title}
                autoFocus
              />
              <TextField
                id="project-subtitle"
                name="subtitle"
                label="Subtítulo"
                defaultValue={project.subtitle}
              />
              {!project.is_inbox && (
                <TextField
                  select
                  id="collection"
                  name="collection"
                  label="Coleção"
                  defaultValue={project.collection ?? ""}
                  slotProps={{ select: { native: true } }}
                >
                  <option value="">Sem coleção</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </TextField>
              )}
              <TextField
                id="project-author"
                name="author"
                label="Autor (opcional)"
                defaultValue={project.author}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              type="button"
              disabled={pending}
              onClick={() => setProperties(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={pending}>
              Salvar
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
      <Dialog
        open={moving}
        onClose={() => {
          if (!pending) setMoving(false);
        }}
        aria-labelledby="move-heading"
      >
        <DialogTitle id="move-heading">
          {project.is_inbox ? "Adicionar ao projeto" : "Mover texto"}
        </DialogTitle>
        <Box component="form" onSubmit={move}>
          <DialogContent>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}
              <TextField
                select
                id="move-project"
                name="project"
                label="Destino"
                required
                defaultValue=""
                slotProps={{ select: { native: true } }}
              >
                <option value="">Escolha um destino</option>
                {data.groups
                  .filter((g) => g.id !== data.group.id)
                  .map((g) => (
                    <option key={g.id} value={`group:${g.id}`}>
                      {project.title} · {g.name}
                    </option>
                  ))}
                {!project.is_inbox && (
                  <option value="loose">Deixar como texto solto</option>
                )}
                {projects
                  .filter((p) => p.id !== project.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button
              type="button"
              disabled={pending}
              onClick={() => setMoving(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="contained" disabled={pending}>
              Mover
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </EditorWorkspace>
  );
}
