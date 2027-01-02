"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, panel, accent, spring } from "./interaction-tools";

export function ExplodedCard({
  zh,
  gap,
  duration,
}: {
  zh: boolean;
  gap: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "卡片拆解" : "Exploded Card";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button type="button" {...toggle} style={{ ...center, width: "100%", height: 164 }}>
      {[-1, 0, 1].map((i) => (
        <span
          key={i}
          style={{
            ...panel,
            gridArea: "1/1",
            width: 146,
            height: 100,
            border: i === 1 ? "2px solid currentColor" : "none",
            background:
              i === -1
                ? accent
                : i === 0
                  ? "repeating-linear-gradient(45deg,#98f6d7 0 6px,transparent 6px 12px)"
                  : "transparent",
            transform:
              "translate(" +
              (open ? i * gap : 0) +
              "px," +
              (open ? -i * gap : 0) +
              "px) perspective(500px) rotateX(48deg) rotateZ(-20deg)",
            transition: "transform " + ms + "ms " + spring,
          }}
        />
      ))}
    </button>
  );
}
