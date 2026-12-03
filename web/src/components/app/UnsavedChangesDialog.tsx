"use client";
import type { useNavigationState } from "@/hooks/navigation/useNavigationState";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
export function UnsavedChangesDialog({
  state,
}: {
  state: ReturnType<typeof useNavigationState>;
}) {
  return (
    <>
      {" "}
      {state.error && !state.open && (
        <Alert
          role="alert"
          severity="warning"
          onClose={() => state.setError("")}
        >
          {state.error}
        </Alert>
      )}
      <Dialog
        open={state.open}
        onClose={() => void state.decide("cancel")}
        aria-labelledby="unsaved-title"
      >
        <DialogTitle id="unsaved-title">Alterações não salvas</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deseja salvar antes de sair deste texto?
          </DialogContentText>
          {state.error && <Alert severity="error">{state.error}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button
            disabled={state.saving}
            onClick={() => void state.decide("cancel")}
          >
            Cancelar
          </Button>
          <Button
            disabled={state.saving}
            onClick={() => void state.decide("discard")}
          >
            Descartar
          </Button>
          <Button
            disabled={state.saving}
            onClick={() => void state.decide("save")}
          >
            Salvar e continuar
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
