import { AppFrame } from "@/components/app/AppFrame";
import { AppProviders } from "@/components/app/AppProviders";
import { DraftProvider } from "@/context/DraftContext";
import { NavigationProvider } from "@/context/NavigationContext";
import { SessionProvider } from "@/context/SessionContext";
import {
  render as testingRender,
  type RenderOptions,
} from "@testing-library/react";
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { RouterContext } from "next/dist/shared/lib/router-context.shared-runtime";
import type { NextRouter } from "next/router";
import type { ReactElement, ReactNode } from "react";
import { vi } from "vitest";
const router = {
  bfcacheId: "test",
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  prefetch: vi.fn(),
  hmrRefresh: vi.fn(),
};
// Outside Next's bundler, next/link resolves to its Pages Router entry point.
const linkRouter: NextRouter = {
  route: "/",
  pathname: "/",
  query: {},
  asPath: "/",
  basePath: "",
  isReady: true,
  isFallback: false,
  isLocaleDomain: false,
  isPreview: false,
  push: vi.fn().mockResolvedValue(true),
  replace: vi.fn().mockResolvedValue(true),
  prefetch: vi.fn().mockResolvedValue(undefined),
  reload: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  beforePopState: vi.fn(),
  events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
};
function Providers({ children }: { children: ReactNode }) {
  return (
    <RouterContext.Provider value={linkRouter}>
      <AppRouterContext.Provider value={router}>
        <PathnameContext.Provider value="/">
          <AppProviders>
            <SessionProvider user={{ id: 7, username: "test" }}>
              <DraftProvider>
                <NavigationProvider>{children}</NavigationProvider>
              </DraftProvider>
            </SessionProvider>
          </AppProviders>
        </PathnameContext.Provider>
      </AppRouterContext.Provider>
    </RouterContext.Provider>
  );
}
export function render(ui: ReactElement, options?: RenderOptions) {
  return testingRender(ui, { wrapper: Providers, ...options });
}

export function TestWorkspace({ children }: { children: ReactNode }) {
  return (
    <AppFrame location={{ kind: "library", mode: "work" }}>{children}</AppFrame>
  );
}
