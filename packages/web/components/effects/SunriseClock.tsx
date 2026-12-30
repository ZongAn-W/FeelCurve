"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { clamp, useDrag, fill } from "./interaction-tools";

export function SunriseClock({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [h, set] = useState(7);
  const { offset, handlers } = useDrag((_, y, cancel) => {
    if (!cancel) set(clamp(h - Math.round(y / travel), 6, 12));
  }, true);
  const hour = clamp(h - Math.round((offset?.y ?? 0) / travel), 6, 12);
  return (
    <button
      type="button"
      {...handlers}
      onClick={(e) => {
        if (!e.detail) set(h === 12 ? 6 : h + 1);
      }}
      onKeyDown={(e) => {
        handlers.onKeyDown(e);
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          set(clamp(h + (e.key === "ArrowUp" ? 1 : -1), 6, 12));
        }
      }}
      style={{ ...handlers.style, background: "linear-gradient(#3585bc,#ffbd84)", color: "white" }}
    >
      <span
        style={{
          ...fill,
          background: "#31183e",
          opacity: (12 - hour) / 10,
          transition: "opacity " + ms + "ms",
        }}
      />
      <span
        style={{
          position: "absolute",
          left: "62%",
          width: 48,
          height: 48,
          borderRadius: "50%",
          background: "#ffe49b",
          boxShadow: "0 0 24px #ffd168",
          bottom: 14 + (hour - 6) * 13,
          transition: offset ? "none" : "bottom " + ms + "ms",
        }}
      />
      <span
        style={{
          ...fill,
          background:
            "linear-gradient(164deg,transparent 58%,#282952 59%),linear-gradient(21deg,#53416e 32%,transparent 33%)",
        }}
      />
      <output style={{ position: "absolute", top: 22, left: 20, fontSize: 26, fontWeight: 600 }}>
        {String(hour).padStart(2, "0")}:00
      </output>
      <span style={{ position: "absolute", bottom: 12 }}>{zh ? "向上拖动" : "Drag up"}</span>
    </button>
  );
}
