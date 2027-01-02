"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, center, accent, fill } from "./interaction-tools";
import { box, tint } from "./control-parts";

export function SplitResizer({
  zh,
  thickness,
  duration,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [v, set] = useState(50),
    [drag, active] = useState(false);
  const start = useRef<number | null>(null);
  function cancel() {
    if (start.current !== null) set(start.current);
    start.current = null;
    active(false);
  }
  const name = zh ? "左栏宽度" : "Left pane width";
  return (
    <div
      style={{
        ...box,
        gap: 0,
        position: "relative",
        display: "flex",
        padding: 0,
        height: 134,
        overflow: "hidden",
      }}
      onDoubleClick={() => set(50)}
    >
      <div
        style={{
          ...center,
          background: tint,
          width: v + "%",
          height: "100%",
          transition: drag ? "none" : "width " + ms + "ms",
        }}
      >
        {v}%
      </div>
      <div style={{ ...center, flex: 1 }}>{100 - v}%</div>
      <input
        type="range"
        className="peer"
        aria-label={name}
        aria-valuetext={v + "%"}
        min={0}
        max={100}
        value={v}
        style={{ ...fill, opacity: 0, cursor: "ew-resize" }}
        onPointerDown={() => {
          start.current = v;
          active(true);
        }}
        onPointerUp={() => {
          start.current = null;
          active(false);
        }}
        onPointerCancel={cancel}
        onBlur={cancel}
        onChange={(e) => set(clamp(+e.target.value, 20, 80))}
        onKeyDown={(e) => {
          if (e.key === "Escape") cancel();
        }}
      />
      <span className="pointer-events-none absolute inset-1 rounded-xl peer-focus-visible:ring-2 peer-focus-visible:ring-current" />
      <span
        aria-hidden
        style={{
          position: "absolute",
          height: "100%",
          width: thickness,
          transform: "translateX(-50%)",
          justifyContent: "center",
          left: v + "%",
          background: accent,
          transition: drag ? "none" : "left " + ms + "ms",
          pointerEvents: "none",
          ...center,
        }}
      >
        <span style={{ background: accent, width: 14, height: 36, borderRadius: 10 }} />
      </span>
    </div>
  );
}
