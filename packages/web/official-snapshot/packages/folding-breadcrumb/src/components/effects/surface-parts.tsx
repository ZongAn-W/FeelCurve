"use client";

import type { ComponentPropsWithRef, CSSProperties } from "react";
import { Key } from "./control-parts";
import { plainSurface, controlWell, fieldColors, fieldText } from "./control-surfaces";

export const well = controlWell;
export const ink = "light-dark(#09090b, #f5f5f3)";
export const muted = "light-dark(#52525b, #a8abb5)";
export const teal = "light-dark(#147061, #71d9bb)";

export const tray = {
  ...plainSurface,
  display: "grid",
  justifyItems: "center",
  gap: 11,
  fontSize: 14,
  color: ink,
} satisfies CSSProperties;

export const editor = {
  minWidth: 0,
  width: "100%",
  padding: "10px 12px",
  border: 0,
  borderRadius: 12,
  background: well,
  color: ink,
  fontSize: 16,
  outlineOffset: 1,
} satisfies CSSProperties;

export const quiet = { background: "transparent", color: muted };
export const selected = { background: fieldColors.valid, color: fieldText.valid };

export function SurfaceKey({ style, ...props }: ComponentPropsWithRef<"button">) {
  const active = props["aria-pressed"] === true || props["aria-pressed"] === "true";
  return (
    <Key
      {...props}
      style={{
        border: 0,
        padding: "8px 13px",
        borderRadius: 11,
        background: active ? teal : well,
        color: active ? fieldColors.idle : ink,
        ...style,
      }}
    />
  );
}
