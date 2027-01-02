import type { CSSProperties } from "react";

// Use the preview's color scheme, which can differ from the page theme.
export const controlSurface = {
  border: 0,
  backgroundColor: "light-dark(#fff, #2b2c32)",
  boxShadow: "0 4px 14px #0e11230d",
} satisfies CSSProperties;

export const plainSurface = {
  ...controlSurface,
  position: "relative",
  width: "100%",
  maxWidth: 304,
  borderRadius: 18,
  padding: 15,
  fontSize: 13,
  fontVariantNumeric: "tabular-nums",
  color: "var(--color-ink)",
  lineHeight: 1.4,
} satisfies CSSProperties;

export const fieldColors = {
  idle: controlSurface.backgroundColor,
  focused: "light-dark(#eef1ff, #323750)",
  error: "light-dark(#ffede9, #4a2d34)",
  valid: "light-dark(#def4e8, #203b31)",
} as const;

export const fieldText = {
  idle: "var(--color-muted)",
  focused: "light-dark(#364db6, #b6c3ff)",
  error: "light-dark(#a93140, #ffadb6)",
  valid: "light-dark(#096647, #86ebbd)",
} as const;

export const controlWell = "light-dark(#eceef2, #414249)";
