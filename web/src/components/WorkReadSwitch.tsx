"use client";
import { useState } from "react";
import Link from "next/link";
import { ModeSwitchTrack } from "@/theme/mode-switch";

type Mode = "work" | "read";

export function WorkReadSwitch({ mode }: { mode: Mode }) {
  const [displayMode, setDisplayMode] = useState(mode);
  const destination = mode === "work" ? "/read" : "/";
  return <ModeSwitchTrack component={Link} href={destination} role="switch"
    aria-label="Modo de leitura" aria-checked={displayMode === "read"} data-mode={displayMode}
    disableRipple
    onClick={(event) => {
      // The Work editor can cancel navigation in its document capture handler.
      if (!event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        setDisplayMode(mode === "work" ? "read" : "work");
      }
    }}
    onKeyDown={(event) => {
      if (event.key === " ") { event.preventDefault(); event.currentTarget.click(); }
    }}>
    <span>Work</span><span>Read</span>
  </ModeSwitchTrack>;
}
