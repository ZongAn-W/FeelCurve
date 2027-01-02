"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, spring } from "./interaction-tools";
import { Key } from "./control-parts";

export function TypePressure({
  zh,
  depth,
  duration,
}: {
  zh: boolean;
  depth: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [x, set] = useState<number | null>(null);
  const text = zh ? "按下试试" : "PRESS";
  return (
    <Key
      aria-label={text}
      style={{
        ...row,
        ...controlSurface,
        background: controlSurface.backgroundColor,
        gap: 0,
        width: 238,
        height: 114,
        fontSize: 42,
        fontWeight: 900,
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        set((e.clientX - r.left) / r.width);
      }}
      onPointerLeave={() => set(null)}
      onPointerCancel={() => set(null)}
      onBlur={() => set(null)}
      onClick={() => set(x === 0.5 ? null : 0.5)}
    >
      {[...text].map((v, i) => (
        <span
          key={i}
          style={{
            flex: 1,
            transformOrigin: "bottom",
            transform:
              "scaleY(" +
              (1 -
                ((x === null ? 0 : Math.max(0, 1 - Math.abs(x - (i + 0.5) / text.length) * 3)) *
                  depth) /
                  100) +
              ")",
            transition: "transform " + ms + "ms " + spring,
          }}
        >
          {v}
        </span>
      ))}
    </Key>
  );
}
