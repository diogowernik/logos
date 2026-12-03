"use client";
import { HeaderActionButton } from "@/components/app/HeaderActionButton";
import { LogoutButton } from "@/components/app/LogoutButton";
import { WorkReadSwitch } from "@/components/app/WorkReadSwitch";
import {
  LibraryIcon,
  MoreVerticalIcon,
} from "@/components/icons/NavigationIcons";
import { WtreeIcon } from "@/components/icons/WtreeIcon";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { HeaderActions } from "@/components/ui/HeaderControls";
import { useNavigation } from "@/context/NavigationContext";
import { AppLink as Link } from "@/navigation/AppLink";
import { locationUrl } from "@/navigation/location";
import {
  HeaderBar,
  HeaderLogo,
  HeaderMenuContent,
  HeaderNavigation,
  HeaderRow,
  HeaderToolbar,
} from "@/theme/header";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import Tooltip from "@mui/material/Tooltip";
import { useState, type ReactNode } from "react";

export function AppHeader({
  mode,
  actions,
}: {
  mode: "work" | "read";
  actions?: ReactNode;
}) {
  const { location } = useNavigation();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const library = locationUrl({ kind: "library", mode });
  return (
    <>
      <HeaderBar
        work={mode === "work"}
        position={mode === "work" ? "static" : "sticky"}
      >
        <HeaderToolbar>
          <HeaderRow>
            <HeaderNavigation component="nav" aria-label="Navegação principal">
              <HeaderLogo
                as={Link}
                href={library}
                aria-label="books — biblioteca"
              >
                <WtreeIcon width={64} />
              </HeaderLogo>
              <HeaderActionButton
                label="Biblioteca"
                icon={<LibraryIcon />}
                href={library}
                active={location?.kind === "library"}
              />
            </HeaderNavigation>
            <HeaderActions>
              <WorkReadSwitch mode={mode} />
              {actions}
              <Tooltip title="Opções do aplicativo">
                <IconButton
                  color="inherit"
                  aria-label="Opções do aplicativo"
                  aria-haspopup="dialog"
                  aria-expanded={Boolean(anchor)}
                  aria-controls={anchor ? "app-options" : undefined}
                  onClick={(event) => setAnchor(event.currentTarget)}
                >
                  <MoreVerticalIcon />
                </IconButton>
              </Tooltip>
            </HeaderActions>
          </HeaderRow>
        </HeaderToolbar>
      </HeaderBar>
      <Popover
        id="app-options"
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <HeaderMenuContent role="dialog" aria-label="Opções do aplicativo">
          <InstallAppButton />
          <Divider />
          <LogoutButton />
        </HeaderMenuContent>
      </Popover>
    </>
  );
}
