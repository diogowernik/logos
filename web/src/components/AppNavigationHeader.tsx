"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Popover from "@mui/material/Popover";
import Divider from "@mui/material/Divider";
import { HeaderBar, HeaderToolbar, HeaderRow, HeaderNavigation, HeaderLogo, HeaderMenuContent } from "@/theme/header";
import { HeaderActions } from "./ui/HeaderControls";
import { HeaderActionButton } from "./HeaderActionButton";
import { WorkReadSwitch } from "./WorkReadSwitch";
import { WtreeIcon } from "./icons/WtreeIcon";
import { LibraryIcon, MoreVerticalIcon } from "./icons/NavigationIcons";
import { InstallAppButton } from "./pwa/InstallAppButton";
import { LogoutButton } from "./LogoutButton";

export function AppNavigationHeader({ mode, actions }: { mode: "work" | "read"; actions?: ReactNode }) {
  const pathname = usePathname();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const library = mode === "read" ? "/read" : "/";
  return <>
    <HeaderBar work={mode === "work"} position={mode === "work" ? "static" : "sticky"}>
      <HeaderToolbar><HeaderRow>
        <HeaderNavigation component="nav" aria-label="Navegação principal">
          <HeaderLogo as={Link} href={library} aria-label="books — biblioteca"><WtreeIcon width={64} /></HeaderLogo>
          <HeaderActionButton label="Biblioteca" icon={<LibraryIcon />} href={library} active={pathname === library} />
        </HeaderNavigation>
        <HeaderActions>
          <WorkReadSwitch mode={mode} />
          {actions}
          <Tooltip title="Opções do aplicativo"><IconButton color="inherit" aria-label="Opções do aplicativo"
            aria-haspopup="dialog" aria-expanded={Boolean(anchor)} aria-controls={anchor ? "app-options" : undefined}
            onClick={(event) => setAnchor(event.currentTarget)}><MoreVerticalIcon /></IconButton></Tooltip>
        </HeaderActions>
      </HeaderRow></HeaderToolbar>
    </HeaderBar>
    <Popover id="app-options" open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
      <HeaderMenuContent role="dialog" aria-label="Opções do aplicativo">
        <InstallAppButton />
        <Divider />
        <LogoutButton />
      </HeaderMenuContent>
    </Popover>
  </>;
}
