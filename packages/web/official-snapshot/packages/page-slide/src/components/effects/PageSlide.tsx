"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, fill, frame, landscape } from "./interaction-tools";

export function PageSlide({
  zh,
  scale,
  duration,
}: {
  zh: boolean;
  scale: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "双向推入转场" : "Page Slide";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button type="button" {...toggle} style={frame}>
      {[0, 1].map((i) => (
        <span
          key={i}
          aria-hidden={i !== +open}
          style={{
            ...fill,
            ...center,
            background: landscape(5 - i),
            color: "white",
            fontSize: 28,
            fontWeight: 700,
            transform:
              "translateX(" +
              (i - Number(open)) * 100 +
              "%) scale(" +
              (i === +open ? 1 : scale / 100) +
              ")",
            transition: "transform " + ms + "ms ease-in-out",
          }}
        >
          {i ? "← 02" : "01 →"}
        </span>
      ))}
    </button>
  );
}
