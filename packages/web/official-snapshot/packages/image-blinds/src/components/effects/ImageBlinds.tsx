"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { fill, frame, landscape } from "./interaction-tools";

export function ImageBlinds({
  zh,
  count,
  duration,
}: {
  zh: boolean;
  count: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "图片百叶窗切换" : "Image Blinds";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button type="button" {...toggle} style={{ ...frame, display: "flex" }}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{
            flex: 1,
            height: "100%",
            transformStyle: "preserve-3d",
            position: "relative",
            transform: "rotateY(" + (open ? 180 : 0) + "deg)",
            transition: "transform " + ms + "ms ease-in-out " + (ms ? i * 35 : 0) + "ms",
          }}
        >
          {[0, 1].map((side) => (
            <span
              key={side}
              style={{
                ...fill,
                backgroundImage: landscape(side + 1),
                backgroundSize: count * 100 + "% 100%",
                backgroundPosition: (100 * i) / (count - 1) + "% 0",
                backfaceVisibility: "hidden",
                transform: "rotateY(" + 180 * side + "deg)",
              }}
            />
          ))}
        </span>
      ))}
    </button>
  );
}
