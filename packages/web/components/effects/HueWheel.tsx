"use client";

// Interaction inspired by 夏夏的AI灵感 · 色相圆环 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-wheel.js
import type { ReactElement } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

export function hueAt(dx: number, dy: number, previous: number) {
  if (Math.hypot(dx, dy) < 4) return previous;
  return (Math.round((Math.atan2(dx, -dy) * 180) / Math.PI) + 360) % 360;
}
type Props = {
  thickness: number;
  duration: number;
  zh: boolean;
  value: number;
  onChange: (n: number) => void;
};
export function HueWheel({ zh, thickness, duration, value, onChange }: Props): ReactElement {
  const ms = useReducedMotion() ? 0 : duration;

  const drag = usePointerPreview(
    value,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      return hueAt(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, value);
    },
    onChange,
  );
  const hue = drag.current;
  const color = "hsl(" + hue + " 82% 52%)";
  return (
    <div
      {...drag.events}
      role="slider"
      aria-label={zh ? "色相" : "Hue"}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={hue}
      aria-valuetext={hue + "°"}
      tabIndex={0}
      onKeyDown={(e) => {
        const next = (
          {
            ArrowRight: value + 1,
            ArrowUp: value + 1,
            ArrowLeft: value - 1,
            ArrowDown: value - 1,
            Home: 0,
            End: 359,
          } as Record<string, number>
        )[e.key];
        if (next != null) {
          e.preventDefault();
          drag.cancel();
          onChange((next + 360) % 360);
        }
      }}
      className="relative grid size-44 touch-none cursor-crosshair place-items-center rounded-full shadow-lg"
      style={{
        background: "conic-gradient(#ff3030,#ffed00,#29d057,#00eaff,#3157ff,#ff24de,#ff3030)",
      }}
    >
      <div
        className="absolute grid place-content-center gap-1 rounded-full bg-surface text-center font-mono"
        style={{ inset: thickness }}
      >
        <span
          className="mx-auto size-12 rounded-full shadow-inner"
          style={{
            background: color,
            transition: "background-color " + (drag.dragging ? 0 : ms) + "ms",
          }}
        />
        {hue}°
      </div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{ transform: "rotate(" + hue + "deg)" }}
      >
        <div
          className="absolute left-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_2px_#2228]"
          style={{ top: thickness / 2 }}
        />
      </div>
    </div>
  );
}
