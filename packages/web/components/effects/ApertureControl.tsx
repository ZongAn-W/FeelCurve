"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, center, landscape } from "./interaction-tools";
import { stack } from "./control-parts";

export function ApertureControl({
  zh,
  angle,
  duration,
}: {
  zh: boolean;
  angle: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(4);
  return (
    <div style={stack}>
      <div
        style={{
          ...center,
          width: 116,
          height: 116,
          border: "5px solid #39354a",
          borderRadius: "50%",
          overflow: "hidden",
          position: "relative",
          background: landscape(3),
        }}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              height: 70,
              width: 115,
              background: "linear-gradient(120deg,#686578,#211f2d)",
              transform:
                "rotate(" + (i * 45 + (n * angle) / 8) + "deg) translateY(" + (-72 + n * 3) + "px)",
              transition: "transform " + ms + "ms",
            }}
          />
        ))}
      </div>
      <label style={row}>
        f/{n}
        <input
          type="range"
          aria-label={zh ? "光圈" : "Aperture"}
          min={2}
          max={8}
          value={n}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
    </div>
  );
}
