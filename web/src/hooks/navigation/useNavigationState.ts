"use client";
import { useSession } from "@/context/SessionContext";
import { locationUrl, type AppLocation } from "@/navigation/location";
import { lastPageKey } from "@/navigation/pwa";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
export type ExitGuard = {
  dirty: boolean;
  busy: boolean;
  save(): Promise<AppLocation>;
  discard(): void;
};
type Result = { allow: boolean; saved?: AppLocation };
export function useNavigationState() {
  const router = useRouter();
  const user = useSession();
  const [location, setLocation] = useState<AppLocation | null>(null);
  useEffect(() => {
    if (!location || location.kind === "new") return;
    try {
      localStorage.setItem(lastPageKey(user.id), locationUrl(location));
    } catch {
      /* Optional preference. */
    }
  }, [location, user.id]);
  const guard = useRef<ExitGuard | null>(null);
  const resolver = useRef<((value: Result) => void) | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const confirmExit = useCallback((): Promise<Result> => {
    if (guard.current?.busy) {
      setError("Aguarde a operação em andamento.");
      return Promise.resolve({ allow: false });
    }
    if (!guard.current?.dirty) return Promise.resolve({ allow: true });
    if (resolver.current) return Promise.resolve({ allow: false });
    setError("");
    setOpen(true);
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);
  const request = useCallback(
    async (action: (saved?: AppLocation) => void) => {
      const result = await confirmExit();
      if (result.allow) action(result.saved);
    },
    [confirmExit],
  );
  const navigate = useCallback(
    (
      to: AppLocation | ((saved?: AppLocation) => AppLocation | null),
      replace = false,
    ) =>
      request((saved) => {
        const destination = typeof to === "function" ? to(saved) : to;
        if (destination)
          router[replace ? "replace" : "push"](locationUrl(destination));
      }),
    [request, router],
  );
  const routePath = useRef<string | null>(null);
  const publish = useCallback((next: AppLocation, fromRoute = false) => {
    const path = locationUrl(next);
    if (fromRoute && routePath.current !== null && routePath.current !== path) {
      // Native history can change the resource while a confirmation is pending.
      resolver.current?.({ allow: false });
      resolver.current = null;
      setOpen(false);
    }
    if (fromRoute) routePath.current = path;
    setLocation(next);
  }, []);
  const finish = (result: Result) => {
    setOpen(false);
    resolver.current?.(result);
    resolver.current = null;
  };
  async function decide(choice: "save" | "discard" | "cancel") {
    if (saving) return;
    if (choice === "cancel") {
      finish({ allow: false });
      return;
    }
    if (choice === "discard") {
      guard.current?.discard();
      finish({ allow: true });
      return;
    }
    setSaving(true);
    setError("");
    try {
      const saved = await guard.current!.save();
      finish({ allow: true, saved });
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Não foi possível salvar.",
      );
    } finally {
      setSaving(false);
    }
  }
  useEffect(
    () => () => {
      resolver.current?.({ allow: false });
    },
    [],
  );
  return {
    location,
    publish,
    guard,
    navigate,
    request,
    confirmExit,
    open,
    saving,
    error,
    setError,
    decide,
  };
}
