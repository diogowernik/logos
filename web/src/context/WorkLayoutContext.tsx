"use client";
import useMediaQuery from "@mui/material/useMediaQuery";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
type RightContext = { key: string; defaultOpen: boolean };
type ShellState = {
  leftOpen: boolean;
  rightOpen: boolean;
  toggleLeft: () => void;
  toggleRight: () => void;
  setRightOpen: (open: boolean) => void;
  rightHost: HTMLDivElement | null;
  setRightContext: (context: RightContext | null) => void;
  hasLeft: boolean;
  hasRight: boolean;
  rightLabel: string;
  desktop: boolean;
  rightDocked: boolean;
  closeLeft(): void;
  attachHost(node: HTMLDivElement | null): void;
};
const ShellContext = createContext<ShellState | null>(null);
export function useShell() {
  const state = useContext(ShellContext);
  if (!state) throw new Error("WorkLayout ausente.");
  return state;
}
export function WorkLayoutProvider({
  children,
  hasLeft,
  hasRight,
  rightLabel,
}: {
  children: ReactNode;
  hasLeft: boolean;
  hasRight: boolean;
  rightLabel: string;
}) {
  const desktop = useMediaQuery("(min-width: 761px)");
  const rightDocked = useMediaQuery("(min-width: 1100px)");
  const wide = useMediaQuery("(min-width: 1280px)");
  const [leftOverride, setLeft] = useState<boolean | null>(null);
  const [rightOverrides, setRightOverrides] = useState<Record<string, boolean>>(
    {},
  );
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = JSON.parse(
          localStorage.getItem("logos.shell.panels") || "{}",
        );
        const savedLeft = typeof saved?.left === "boolean" ? saved.left : null;
        const savedRight =
          saved?.right &&
          typeof saved.right === "object" &&
          !Array.isArray(saved.right)
            ? (Object.fromEntries(
                Object.entries(saved.right).filter(
                  ([, value]) => typeof value === "boolean",
                ),
              ) as Record<string, boolean>)
            : {};
        setLeft((current) => current ?? savedLeft);
        setRightOverrides((current) => ({ ...savedRight, ...current }));
      } catch {
        /* Local preferences never block the workspace. */
      }
      setPreferencesLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!preferencesLoaded) return;
    try {
      localStorage.setItem(
        "logos.shell.panels",
        JSON.stringify({ left: leftOverride, right: rightOverrides }),
      );
    } catch {
      /* Storage-disabled browsers still allow panel controls. */
    }
  }, [leftOverride, rightOverrides, preferencesLoaded]);
  const [rightContext, setRightContext] = useState<RightContext | null>(null);
  const rightKey = rightContext?.key ?? "default";
  const [rightHost, setHost] = useState<HTMLDivElement | null>(null);
  const rightOpen =
    hasRight && (rightOverrides[rightKey] ?? rightContext?.defaultOpen ?? wide);
  const leftOpen =
    hasLeft && (leftOverride ?? desktop) && (desktop || !rightOpen);
  const attachHost = useCallback(
    (node: HTMLDivElement | null) => setHost(node),
    [],
  );
  const setRightOpen = useCallback(
    (open: boolean) => {
      setRightOverrides((current) => ({ ...current, [rightKey]: open }));
      if (!desktop && open) setLeft(false);
    },
    [desktop, rightKey],
  );
  const state = {
    leftOpen,
    rightOpen,
    toggleLeft: () => {
      setLeft(!leftOpen);
      if (!desktop && !leftOpen) setRightOpen(false);
    },
    toggleRight: () => setRightOpen(!rightOpen),
    setRightOpen,
    rightHost,
    setRightContext,
    hasLeft: hasLeft,
    hasRight: hasRight,
    rightLabel,
  };

  return (
    <ShellContext.Provider
      value={{
        ...state,
        desktop,
        rightDocked,
        closeLeft: () => setLeft(false),
        attachHost,
      }}
    >
      {children}
    </ShellContext.Provider>
  );
}
