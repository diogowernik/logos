"use client";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Link from "next/link";
export default function NotFound() {
  return (
    <Stack component="main" spacing={2}>
      <Typography component="h1" variant="h5">
        Conteúdo não encontrado
      </Typography>
      <Typography>
        Este conteúdo não existe ou não está disponível para sua conta.
      </Typography>
      <Button component={Link} href="/">
        Biblioteca
      </Button>
    </Stack>
  );
}
