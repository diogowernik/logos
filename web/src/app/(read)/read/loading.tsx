import Stack from "@mui/material/Stack";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
export default function ReadLoading() {
  return <Stack spacing={2}><CircularProgress aria-label="Carregando leitura" /><Typography>Carregando leitura…</Typography></Stack>;
}
