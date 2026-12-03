import SvgIcon from "@mui/material/SvgIcon";

export function FavoriteIcon({ filled = false }: { filled?: boolean }) {
  return (
    <SvgIcon>
      <path
        d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </SvgIcon>
  );
}
export function FontSizeIcon({ increase }: { increase: boolean }) {
  return (
    <SvgIcon>
      <path
        d="m3 19 5-14 5 14M5 14h6M15 12h7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      {increase && (
        <path d="M18.5 8.5v7" stroke="currentColor" strokeWidth="1.6" />
      )}
    </SvgIcon>
  );
}
