"use client";
import { controlSurface, controlWell } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { fill, row, panel, frame, keycap, landscape } from "./interaction-tools";

export function FloatingToolbar({
  zh,
  gap,
  duration,
}: {
  zh: boolean;
  gap: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "悬浮操作栏" : "Floating Toolbar";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  const [turn, setTurn] = useState(0);
  const [flip, setFlip] = useState(false);
  return (
    <div style={{ ...frame, border: 0, boxShadow: "none" }}>
      <button
        type="button"
        {...toggle}
        aria-expanded={open}
        style={{ ...fill, outlineOffset: -4, overflow: "hidden" }}
      >
        <span
          style={{
            ...fill,
            background: landscape(4),
            transform: "rotate(" + turn * 180 + "deg) scaleX(" + (flip ? -1 : 1) + ")",
            transition: "transform " + ms + "ms",
          }}
        />
      </button>
      <div
        inert={!open}
        style={{
          ...panel,
          ...controlSurface,
          ...row,
          gap,
          position: "absolute",
          bottom: 10,
          padding: 6,
          opacity: +open,
          transform: "translateY(" + (open ? 0 : 20) + "px)",
          transition: "opacity " + ms + "ms,transform " + ms + "ms",
        }}
      >
        <button
          type="button"
          style={{ ...keycap, border: 0, boxShadow: "none", background: controlWell, fontSize: 20 }}
          aria-label={zh ? "旋转" : "Rotate"}
          onClick={() => setTurn((t) => t + 1)}
        >
          ↻
        </button>
        <button
          type="button"
          style={{ ...keycap, border: 0, boxShadow: "none", background: controlWell, fontSize: 20 }}
          aria-label={zh ? "水平翻转" : "Flip horizontally"}
          onClick={() => setFlip(!flip)}
        >
          ↔
        </button>
      </div>
    </div>
  );
}
