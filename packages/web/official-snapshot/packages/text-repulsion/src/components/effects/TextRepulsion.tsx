"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, frame, spring } from "./interaction-tools";

export function TextRepulsion({
  zh,
  push,
  duration,
}: {
  zh: boolean;
  push: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [pointer, setPointer] = useState<number | null>(null);
  const word = zh ? "保持距离" : "Space";
  return (
    <button
      type="button"
      aria-label={word}
      style={{ ...frame, ...controlSurface, ...row, gap: 0, fontWeight: 700, fontSize: 30 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPointer(e.clientX - r.left - r.width / 2);
      }}
      onPointerLeave={() => setPointer(null)}
      onBlur={() => setPointer(null)}
      onClick={() => setPointer(pointer === 0 ? null : 0)}
    >
      {Array.from(word).map((c, i) => {
        const dx = (i - (word.length - 1) / 2) * 32 - (pointer ?? 0);
        const x = pointer === null ? 0 : Math.sign(dx) * push * Math.max(0, 1 - Math.abs(dx) / 72);
        return (
          <span
            key={i}
            aria-hidden
            style={{
              width: 32,
              transform: "translateX(" + x + "px)",
              transition: "transform " + ms + "ms " + spring,
            }}
          >
            {c}
          </span>
        );
      })}
    </button>
  );
}
