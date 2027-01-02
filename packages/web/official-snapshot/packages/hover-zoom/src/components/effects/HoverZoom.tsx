"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { fill, frame, landscape } from "./interaction-tools";

export function HoverZoom({ zh, zoom, duration }: { zh: boolean; zoom: number; duration: number }) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "图片悬停变焦" : "Hover Zoom";
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [origin, setOrigin] = useState("center");
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pinned}
      style={frame}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || pinned) return;
        const r = e.currentTarget.getBoundingClientRect();
        setHover(true);
        setOrigin(
          ((e.clientX - r.left) / r.width) * 100 +
            "% " +
            ((e.clientY - r.top) / r.height) * 100 +
            "%",
        );
      }}
      onPointerLeave={() => {
        setHover(false);
        setOrigin("center");
      }}
      onBlur={() => setPinned(false)}
      onClick={() => {
        setPinned(!pinned);
        setHover(false);
        setOrigin("center");
      }}
    >
      <span
        style={{
          ...fill,
          background: landscape(5),
          transformOrigin: origin,
          transform: "scale(" + (hover || pinned ? zoom / 100 : 1) + ")",
          transition: "transform " + ms + "ms, transform-origin " + ms / 3 + "ms",
        }}
      />
    </button>
  );
}
