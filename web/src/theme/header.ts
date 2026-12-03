import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { alpha, styled } from "@mui/material/styles";
import Toolbar from "@mui/material/Toolbar";

export const HeaderBar = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== "work",
})<{ work: boolean }>(({ theme, work }) => ({
  backgroundColor: theme.app.header,
  color: theme.app.headerText,
  boxShadow: "0 2px 5px rgb(0 0 0 / 16%)",
  zIndex: work ? theme.zIndex.drawer + 1 : theme.zIndex.appBar,
}));
export const HeaderToolbar = styled(Toolbar)(({ theme }) => ({
  minHeight: 56,
  [theme.breakpoints.up("sm")]: { minHeight: 64 },
}));
export const HeaderRow = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  flexWrap: "wrap",
  gap: theme.spacing(1),
  width: "100%",
  paddingBlock: theme.spacing(0.5),
}));
export const HeaderNavigation = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  flexShrink: 0,
})) as typeof Box;
export const HeaderLogo = styled("a")({
  display: "flex",
  alignItems: "center",
  flexShrink: 0,
});
export const HeaderMenuContent = styled(Box)(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(1),
  padding: theme.spacing(2),
  minWidth: 220,
}));

export const HeaderButton = styled(Button)(({ theme }) => ({
  '&[aria-current="page"]': {
    backgroundColor: alpha(theme.app.headerText, 0.16),
    borderRadius: 999,
  },
  [theme.breakpoints.down("sm")]: {
    minWidth: 36,
    width: 36,
    height: 36,
    padding: 0,
    borderRadius: "50%",
    "& .MuiButton-startIcon": { margin: 0 },
    "& .header-action-label": { display: "none" },
  },
})) as typeof Button;
