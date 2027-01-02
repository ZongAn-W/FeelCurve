"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, panel, landscape } from "./interaction-tools";

export function ExpandableBentoGrid({
  zh,
  ratio,
  duration,
}: {
  zh: boolean;
  ratio: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "Bento 网格展开" : "Expandable Bento Grid";
  const [active, setActive] = useState(-1);
  const tracks = (n: number) =>
    n < 0 ? "1fr 1fr" : n === 0 ? ratio + "fr 1fr" : "1fr " + ratio + "fr";
  return (
    <div
      style={{
        display: "grid",
        gap: 6,
        width: "100%",
        height: 156,
        gridTemplateColumns: tracks(active < 0 ? -1 : active % 2),
        gridTemplateRows: tracks(Math.floor(active / 2)),
        transition: "grid-template-columns " + ms + "ms,grid-template-rows " + ms + "ms",
      }}
    >
      {["✳", "◍", "✦", "⌘"].map((icon, i) => (
        <button
          type="button"
          key={icon}
          aria-label={label + " " + (i + 1)}
          aria-pressed={i === active}
          onClick={() => setActive(i === active ? -1 : i)}
          style={{
            ...panel,
            ...controlSurface,
            ...center,
            borderRadius: 16,
            minHeight: 0,
            minWidth: 0,
            overflow: "hidden",
            background: i === active ? landscape(i) : controlSurface.backgroundColor,
            color: i === active ? "white" : "inherit",
            fontSize: i === active ? 36 : 22,
          }}
        >
          {icon}
        </button>
      ))}
    </div>
  );
}
