"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { landscape } from "./interaction-tools";
import { Key, stack } from "./control-parts";

export function ViewFlip({
  zh,
  radius,
  duration,
}: {
  zh: boolean;
  radius: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [grid, set] = useState(false);
  return (
    <div style={stack}>
      <div style={{ width: 180, height: 108, position: "relative" }}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              background: landscape(i + 2),
              width: grid ? 86 : 180,
              height: grid ? 50 : 23,
              left: grid ? (i % 2) * 94 : 0,
              top: grid ? Math.floor(i / 2) * 56 : i * 28,
              borderRadius: radius,
              transition: "all " + ms + "ms",
            }}
          />
        ))}
      </div>
      <Key aria-pressed={grid} onClick={() => set(!grid)}>
        <span
          style={{
            transform: grid ? "rotateX(180deg)" : "none",
            transition: "transform " + ms + "ms",
          }}
        >
          {grid ? "☷" : "⊞"}
        </span>
        {grid ? (zh ? "列表" : "List") : zh ? "网格" : "Grid"}
      </Key>
    </div>
  );
}
