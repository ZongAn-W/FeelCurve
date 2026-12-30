"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { fill, frame, landscape } from "./interaction-tools";

export function PixelDissolve({
  zh,
  spread,
  duration,
}: {
  zh: boolean;
  spread: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "图片像素消散" : "Pixel Dissolve";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button type="button" {...toggle} style={frame}>
      <span
        style={{
          ...fill,
          display: "grid",
          gridTemplateColumns: "repeat(12,1fr)",
          gridTemplateRows: "repeat(8,1fr)",
        }}
      >
        {Array.from({ length: 96 }, (_, i) => {
          const a = i * 2.4;
          return (
            <span
              key={i}
              style={{
                backgroundImage: landscape(0),
                backgroundSize: "1200% 800%",
                backgroundPosition:
                  ((i % 12) / 11) * 100 + "% " + (Math.floor(i / 12) / 7) * 100 + "%",
                transition: "transform " + ms + "ms, opacity " + ms + "ms",
                transform: open
                  ? "translate(" +
                    Math.cos(a) * spread +
                    "px," +
                    Math.sin(a) * spread +
                    "px) scale(.48) rotate(" +
                    (i % 7) * 12 +
                    "deg)"
                  : "none",
                opacity: open ? 0.42 : 1,
              }}
            />
          );
        })}
      </span>
    </button>
  );
}
