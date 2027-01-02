"use client";

import {
  useRef,
  useState,
  useLayoutEffect,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
  type PointerEvent,
  type KeyboardEvent,
} from "react";
import { accent, center, clamp, keycap, panel, play, row } from "./interaction-tools";

export const colors = [accent, "#127969", "#bf4a35", "#3c66b4"];
export const tint = "rgba(133,118,236,.17)";
export const stack: CSSProperties = { ...center, gap: 7 };
export const box: CSSProperties = {
  ...panel,
  ...stack,
  padding: 12,
  width: "100%",
  maxWidth: 264,
  fontVariantNumeric: "tabular-nums",
};
export const field: CSSProperties = {
  ...panel,
  borderRadius: 10,
  background: tint,
  color: "inherit",
  width: "100%",
  minWidth: 0,
  padding: "8px 10px",
  fontSize: 16,
};

export function Key({ style, ...props }: ComponentPropsWithRef<"button">) {
  return (
    <button
      type="button"
      {...props}
      style={{
        ...keycap,
        boxShadow: "none",
        minHeight: 38,
        fontSize: 13,
        fontWeight: 600,
        border: "1px solid var(--color-line, #838a9b55)",
        background: props["aria-pressed"]
          ? accent
          : "var(--demo-panel, var(--color-surface, #333744))",
        color: props["aria-pressed"] ? "white" : "inherit",
        opacity: props.disabled ? 0.55 : 1,
        ...style,
      }}
    />
  );
}
export function Choices({
  labels,
  value,
  change,
  ms,
}: {
  labels: string[];
  value: number;
  change: (i: number) => void;
  ms: number;
}) {
  return (
    <div style={{ ...row, gap: 5 }}>
      {labels.map((s, i) => (
        <Key
          key={i}
          aria-pressed={i === value}
          style={{ transition: "background-color " + ms + "ms", paddingInline: 9 }}
          onClick={() => change(i)}
        >
          {s}
        </Key>
      ))}
    </div>
  );
}
export function Reveal({
  ms,
  children,
  distance = 10,
  x = 0,
}: {
  ms: number;
  children: ReactNode;
  distance?: number;
  x?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    play(
      ref.current,
      [
        { transform: "translate(" + x + "px," + distance + "px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      ms,
    );
  }, [ms, distance, x]);
  return <div ref={ref}>{children}</div>;
}

export function usePad(x: number, y: number) {
  const [[left, top], set] = useState([x, y]);
  const start = useRef<{ id: number; position: [number, number] } | null>(null);
  function move(e: PointerEvent<HTMLButtonElement>) {
    if (start.current?.id !== e.pointerId) return;
    const r = e.currentTarget.getBoundingClientRect();
    set([
      clamp(Math.round((100 * (e.clientX - r.left)) / r.width), 0, 100),
      clamp(Math.round((100 * (e.clientY - r.top)) / r.height), 0, 100),
    ]);
  }
  function cancel() {
    if (start.current) set(start.current.position);
    start.current = null;
  }
  return [
    left,
    top,
    {
      style: { position: "relative", touchAction: "none", cursor: "crosshair" } as CSSProperties,
      onPointerDown(e: PointerEvent<HTMLButtonElement>) {
        if (e.button || !e.isPrimary) return;
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { id: e.pointerId, position: [left, top] };
        move(e);
      },
      onPointerMove: move,
      onPointerUp(e: PointerEvent<HTMLButtonElement>) {
        if (start.current?.id === e.pointerId) {
          move(e);
          start.current = null;
        }
      },
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onBlur: cancel,
      onKeyDown(e: KeyboardEvent) {
        if (e.key === "Escape") cancel();
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          set([
            clamp(left + Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft"), 0, 100),
            clamp(top + Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp"), 0, 100),
          ]);
        }
      },
      onClick(e: React.MouseEvent) {
        if (!e.detail) set([x, y]);
      },
    },
  ] as const;
}
