import ButtonBase from "@mui/material/ButtonBase";
import { styled } from "@mui/material/styles";

// One switch with two labels and a sliding thumb, shared by both modes.
export const ModeSwitchTrack = styled(ButtonBase)(({ theme }) => ({
  position: "relative",
  display: "inline-grid",
  gridTemplateColumns: "1fr 1fr",
  flexShrink: 0,
  width: "clamp(128px, 30vw, 168px)",
  height: 32,
  padding: 3,
  borderRadius: 999,
  backgroundColor: theme.app.surfaces.header,
  color: theme.palette.text.secondary,
  fontFamily: theme.typography.fontFamily,
  fontSize: theme.typography.button.fontSize,
  fontWeight: 400,
  textDecoration: "none",
  "&:hover": { textDecoration: "none" },
  "&::before": {
    content: '""',
    position: "absolute",
    insetBlock: 3,
    left: 3,
    width: "calc(50% - 3px)",
    borderRadius: "inherit",
    backgroundColor: theme.palette.background.paper,
    boxShadow: "0 1px 3px rgb(0 0 0 / 9%)",
    transition: theme.transitions.create("transform", { duration: 180 }),
  },
  '&[data-mode="read"]::before': { transform: "translateX(100%)" },
  "& > span": {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: "100%",
    height: "100%",
    textAlign: "center",
  },
  '&[data-mode="work"] > span:first-of-type, &[data-mode="read"] > span:last-of-type':
    {
      color: theme.palette.text.primary,
    },
  "&.Mui-focusVisible": {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 3,
  },
  "@media (prefers-reduced-motion: reduce)": {
    "&::before": { transition: "none" },
  },
})) as typeof ButtonBase;
