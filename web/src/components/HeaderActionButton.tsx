"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import Tooltip from "@mui/material/Tooltip";
import { HeaderButton } from "@/theme/header";

export function HeaderActionButton({ label, actionLabel = label, icon, href, active, onClick, expanded, controls }: {
  label: string; actionLabel?: string; icon: ReactNode; href?: string; active?: boolean;
  onClick?: () => void; expanded?: boolean; controls?: string;
}) {
  return <Tooltip title={actionLabel}>
    <HeaderButton component={href ? Link : "button"} href={href} variant="text" color="inherit" startIcon={icon}
      aria-label={actionLabel} aria-current={active ? "page" : undefined}
      aria-expanded={expanded} aria-controls={controls} onClick={onClick}>
      <span className="header-action-label">{label}</span>
    </HeaderButton>
  </Tooltip>;
}
