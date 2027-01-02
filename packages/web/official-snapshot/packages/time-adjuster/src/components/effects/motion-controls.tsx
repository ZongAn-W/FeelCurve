"use client";
import type { CSSProperties, ComponentPropsWithRef } from "react";
import { panel } from "./interaction-tools";

export const surface: CSSProperties = {
  ...panel,
  width: "100%",
  maxWidth: 304,
  padding: 14,
  fontSize: 13,
  fontVariantNumeric: "tabular-nums",
  background: "var(--demo-panel, #20242e)",
  color: "var(--color-ink)",
  lineHeight: 1.4,
};
export const spreadRow: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
};
export const hint: CSSProperties = { color: "var(--color-muted)", fontSize: 12, fontWeight: 500 };
export const inset = "var(--demo-inset, #141821)";
export const line = "1px solid var(--color-line)";
export const ease = "cubic-bezier(.22,.74,.22,1)";
export const tone = (light: string, dark: string) => "light-dark(" + light + ", " + dark + ")";
export const teal = tone("#057569", "#58debd");
export const blue = tone("#315cc3", "#93b6ff");
export const orange = tone("#aa490f", "#ffab6b");

export function Action({ style, ...props }: ComponentPropsWithRef<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-40"
      style={{
        fontSize: 12,
        fontWeight: 600,
        borderRadius: 10,
        padding: "6px 10px",
        minHeight: 32,
        display: "inline-flex",
        gap: 5,
        justifyContent: "center",
        alignItems: "center",
        background: inset,
        ...style,
      }}
    />
  );
}

export function Switcher({
  labels,
  current,
  select,
  ms,
  color = blue,
  borderless = false,
}: {
  labels: string[];
  current: number;
  select: (i: number) => void;
  ms: number;
  color?: string;
  borderless?: boolean;
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "grid",
        gridTemplateColumns: `repeat(${labels.length},1fr)`,
        padding: 3,
        background: inset,
        borderRadius: 12,
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          top: 3,
          bottom: 3,
          left: 3,
          width: `calc((100% - 6px) / ${labels.length})`,
          transform: `translateX(${current * 100}%)`,
          transition: `transform ${ms}ms ${ease}`,
          boxShadow: "0 1px 5px #0001",
          background: borderless ? "light-dark(#fff, #3b3f4a)" : "var(--demo-panel,#343a49)",
          border: borderless ? 0 : line,
          borderRadius: 9,
        }}
      />
      {labels.map((label, i) => (
        <Action
          key={i}
          aria-pressed={current === i}
          onClick={() => select(i)}
          style={{
            padding: 2,
            minHeight: 30,
            position: "relative",
            background: "transparent",
            color: current === i ? color : "var(--color-muted)",
          }}
        >
          {label}
        </Action>
      ))}
    </div>
  );
}
export function Stroke({ d, size = 18, width = 2 }: { d: string; size?: number; width?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}
