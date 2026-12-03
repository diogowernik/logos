"use client";
import { PwaProvider } from "@/components/pwa/PwaProvider";
import { appConfig } from "@/config/app";
import { createAppTheme } from "@/theme/index";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
const theme = createAppTheme(appConfig.identity);
export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, staleTime: 30000, refetchOnWindowFocus: false },
          mutations: { retry: 0 },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <PwaProvider>{children}</PwaProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
