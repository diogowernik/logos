"use client";
import { useNavigation } from "@/context/NavigationContext";
import { changeMode, locationUrl, type Mode } from "@/navigation/location";
import { ModeSwitchTrack } from "@/theme/mode-switch";
import Tooltip from "@mui/material/Tooltip";
import Link from "next/link";
export function WorkReadSwitch({ mode }: { mode: Mode }) {
  const navigation = useNavigation();
  const current = navigation.location;
  const other = mode === "work" ? "read" : "work";
  const target = current ? changeMode(current, other) : null;
  const control = (
    <ModeSwitchTrack
      component={Link}
      href={target ? locationUrl(target) : "#"}
      role="switch"
      aria-label="Modo de leitura"
      aria-checked={mode === "read"}
      aria-disabled={!target}
      data-mode={mode}
      disableRipple
      onNavigate={(event: { preventDefault(): void }) => {
        event.preventDefault();
        if (current && target)
          void navigation.navigate((saved) =>
            changeMode(saved ?? current, other),
          );
      }}
      onKeyDown={(event) => {
        if (event.key === " ") {
          event.preventDefault();
          event.currentTarget.click();
        }
      }}
    >
      <span>Work</span>
      <span>Read</span>
    </ModeSwitchTrack>
  );
  return target ? (
    control
  ) : (
    <Tooltip title="Read está disponível na biblioteca de livros e nos livros.">
      {control}
    </Tooltip>
  );
}
