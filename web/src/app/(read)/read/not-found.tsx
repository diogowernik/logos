"use client";
import Link from "next/link";
import Stack from "@mui/material/Stack";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
export default function ReadNotFound() {
  return <Stack spacing={2}><Alert severity="info">Este livro ou texto não está disponível.</Alert><Button component={Link} href="/read">Voltar à biblioteca</Button></Stack>;
}
