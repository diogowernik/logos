"use client";
import { AppHeader } from "@/components/app/AppHeader";
import { HeaderActionButton } from "@/components/app/HeaderActionButton";
import { SidebarIcon } from "@/components/icons/NavigationIcons";
import { useShell } from "@/context/WorkLayoutContext";

export function WorkHeader() {
  const shell = useShell();
  return (
    <AppHeader
      mode="work"
      actions={
        <>
          {shell.hasLeft && (
            <HeaderActionButton
              label="Navegação"
              icon={<SidebarIcon />}
              actionLabel={
                shell.leftOpen ? "Recolher navegação" : "Mostrar navegação"
              }
              expanded={shell.leftOpen}
              controls="app-left-panel"
              onClick={shell.toggleLeft}
            />
          )}
          {shell.hasRight && (
            <HeaderActionButton
              label={shell.rightLabel}
              icon={<SidebarIcon side="right" />}
              actionLabel={`${shell.rightOpen ? "Ocultar" : "Mostrar"} ${shell.rightLabel.toLocaleLowerCase("pt-BR")}`}
              expanded={shell.rightOpen}
              controls="app-right-panel"
              onClick={shell.toggleRight}
            />
          )}
        </>
      }
    />
  );
}
