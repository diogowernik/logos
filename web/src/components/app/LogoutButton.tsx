"use client";
import { authApi } from "@/api/auth";
import { useNavigation } from "@/context/NavigationContext";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const client = useQueryClient();
  const navigation = useNavigation();
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);
  async function logout() {
    if (!(await navigation.confirmExit()).allow) return;
    setPending(true);
    setError(false);
    try {
      await authApi.logout();
      client.clear();
      router.replace("/login");
      router.refresh();
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }
  return (
    <Stack direction="row" spacing={1}>
      {error && (
        <Typography role="alert" variant="caption">
          Não foi possível sair.
        </Typography>
      )}
      <Button
        color="inherit"
        variant="text"
        onClick={logout}
        disabled={pending}
      >
        {pending ? "Saindo…" : "Sair"}
      </Button>
    </Stack>
  );
}
