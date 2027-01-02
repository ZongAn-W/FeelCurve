"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, panel, spring, clamp, useDrag } from "./interaction-tools";

export function FloatingDragCard({
  zh,
  angle,
  duration,
}: {
  zh: boolean;
  angle: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "卡片悬浮跟随" : "Floating Drag Card";
  const [side, setSide] = useState(0);
  const { offset, handlers } = useDrag(() => setSide(0), true);
  const x = clamp(offset?.x ?? side, -60, 60);
  return (
    <button
      type="button"
      {...handlers}
      style={{ ...handlers.style, ...controlSurface }}
      onBlur={() => {
        handlers.onBlur();
        setSide(0);
      }}
      aria-label={label}
      onClick={(e) => {
        if (!e.detail) setSide(side === 0 ? 48 : side > 0 ? -48 : 0);
      }}
    >
      <span
        style={{
          ...panel,
          ...center,
          width: 104,
          height: 78,
          background: "#f8c55d",
          color: "#493513",
          fontSize: 22,
          transform:
            "translate(" +
            x +
            "px," +
            clamp(offset?.y ?? 0, -26, 26) +
            "px) rotate(" +
            (x * angle) / 60 +
            "deg)",
          transition: offset ? "none" : "transform " + ms + "ms " + spring,
        }}
      >
        ✎ {zh ? "便签" : "Note"}
      </span>
    </button>
  );
}
