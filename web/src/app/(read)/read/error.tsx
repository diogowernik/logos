"use client";
import Link from "next/link";
import Stack from "@mui/material/Stack";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
export default function ReadError({ reset }: { reset: () => void }) {
  return <Stack spacing={2}><Alert severity="error">Não foi possível carregar a leitura agora.</Alert>
    <Button onClick={reset}>Tentar novamente</Button><Button component={Link} href="/read">Voltar à biblioteca</Button></Stack>;
}
