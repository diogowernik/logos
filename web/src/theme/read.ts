import Box from "@mui/material/Box";
import { styled } from "@mui/material/styles";

// Read has its own light surface and document composition; Work keeps its theme.
export const ReadSurface = styled(Box)(({ theme }) => ({
  minHeight: "100dvh",
  backgroundColor: theme.palette.background.paper,
}));
export const ReadMain = styled(Box)(({ theme }) => ({
  maxWidth: 800,
  marginInline: "auto",
  padding: theme.spacing(3, 2, 6),
  minWidth: 0,
})) as typeof Box;
export const ReadList = styled(Box)(({ theme }) => ({
  display: "grid",
  gap: theme.spacing(1),
}));
export const ReadRow = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
  minWidth: 0,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
  padding: theme.spacing(1, 1.5),
  '&[data-favorite="true"]': { borderColor: theme.palette.primary.main },
}));
export const ReadRowLink = styled("a")(({ theme }) => ({
  display: "block",
  flex: 1,
  minWidth: 0,
  paddingBlock: theme.spacing(1),
  color: "inherit",
  textDecoration: "none",
  overflowWrap: "anywhere",
}));
export const ReadActions = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: theme.spacing(1),
  justifyContent: "space-between",
}));
export const ReadTocDrawer = styled(Box)(({ theme }) => ({
  width: 320,
  maxWidth: "85vw",
  padding: theme.spacing(2),
}));
export const ReadArticle = styled("article")({
  maxWidth: "100%",
  minWidth: 0,
  "& .markdown": { fontSize: "1.25rem", lineHeight: 1.8 },
  "& .markdown p, & .markdown ul, & .markdown ol": { marginBlock: "0 1em" },
  // Document headings retain the restrained sizes already used by Books.
  "& .markdown h1": { fontSize: "1.8rem", lineHeight: 1.25 },
  "& .markdown h2": { fontSize: "1.45rem", lineHeight: 1.35 },
  "& .markdown h3": { fontSize: "1.2rem" },
  ...Object.fromEntries(
    Array.from({ length: 14 }, (_, i) => {
      const scale = 95 + i * 5;
      return [
        `&[data-scale="${scale}"] .markdown`,
        { fontSize: `${scale / 100}rem` },
      ];
    }),
  ),
});
export const ReadPager = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: theme.spacing(2),
})) as typeof Box;
