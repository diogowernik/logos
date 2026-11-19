"use client";
import { AppNavigationHeader } from "./AppNavigationHeader";
import { HeaderActionButton } from "./HeaderActionButton";
import { SidebarIcon } from "./icons/NavigationIcons";
import { useShell } from "./shell/AppShell";

export function AppHeader() {
  const shell = useShell();
  return <AppNavigationHeader mode="work" actions={<>
    {shell.hasLeft && <HeaderActionButton label="Navegação" icon={<SidebarIcon />}
      actionLabel={shell.leftOpen ? "Recolher navegação" : "Mostrar navegação"}
      expanded={shell.leftOpen} controls="app-left-panel" onClick={shell.toggleLeft} />}
    {shell.hasRight && <HeaderActionButton label={shell.rightLabel} icon={<SidebarIcon side="right" />}
      actionLabel={`${shell.rightOpen ? "Ocultar" : "Mostrar"} ${shell.rightLabel.toLocaleLowerCase("pt-BR")}`}
      expanded={shell.rightOpen} controls="app-right-panel" onClick={shell.toggleRight} />}
  </>} />;
}
