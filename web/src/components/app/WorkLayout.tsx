"use client";
import { WorkLayoutProvider, useShell } from "@/context/WorkLayoutContext";
import {
  NavigationBoundary,
  PanelCloseButton,
  PreviewPanel,
  WorkspaceColumns,
  WorkspaceDrawer,
  WorkspaceMain,
  WorkspaceRoot,
} from "@/theme/workspace";
import type { ReactNode } from "react";
type Props = {
  children: ReactNode;
  header: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  leftLabel?: string;
  rightLabel?: string;
};
export function WorkLayout(props: Props) {
  return (
    <WorkLayoutProvider
      hasLeft={Boolean(props.left)}
      hasRight={props.right !== undefined}
      rightLabel={props.rightLabel ?? "Preview"}
    >
      <WorkLayoutContent {...props} />
    </WorkLayoutProvider>
  );
}
function WorkLayoutContent({
  children,
  header,
  left,
  right,
  leftLabel = "Navegação",
  rightLabel = "Preview",
}: Props) {
  const {
    desktop,
    rightDocked,
    leftOpen,
    rightOpen,
    closeLeft,
    setRightOpen,
    attachHost,
  } = useShell();
  function panel(
    side: "left" | "right",
    content: ReactNode,
    open: boolean,
    label: string,
  ) {
    const docked = desktop && (side === "left" || rightDocked);
    return (
      <WorkspaceDrawer
        panelSide={side}
        docked={docked}
        expanded={open}
        variant={docked ? "permanent" : "temporary"}
        anchor={side}
        open={open}
        onClose={() => (side === "left" ? closeLeft() : setRightOpen(false))}
        slotProps={{
          root: { keepMounted: true },
          paper: {
            component: "aside",
            id: side === "left" ? "app-left-panel" : "app-right-panel",
            "aria-label": label,
          },
        }}
      >
        {!docked && (
          <PanelCloseButton
            variant="text"
            onClick={() =>
              side === "left" ? closeLeft() : setRightOpen(false)
            }
          >
            Fechar{" "}
            {side === "left"
              ? "navegação"
              : rightLabel.toLocaleLowerCase("pt-BR")}
          </PanelCloseButton>
        )}
        {side === "left" ? (
          content
        ) : (
          <PreviewPanel id="text-preview">
            {content}
            <div ref={attachHost} />
          </PreviewPanel>
        )}
      </WorkspaceDrawer>
    );
  }
  return (
    <WorkspaceRoot>
      {header}
      <WorkspaceColumns>
        {left && (
          <NavigationBoundary
            onClick={(event) => {
              if (
                !desktop &&
                !event.defaultPrevented &&
                (event.target as HTMLElement).closest("a[href]")
              )
                closeLeft();
            }}
          >
            {panel("left", left, leftOpen, leftLabel)}
          </NavigationBoundary>
        )}
        <WorkspaceMain component="main">{children}</WorkspaceMain>
        {right !== undefined && panel("right", right, rightOpen, rightLabel)}
      </WorkspaceColumns>
    </WorkspaceRoot>
  );
}
