"use client";

// Interaction inspired by 夏夏的AI灵感 · 色相圆环 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-wheel.js
import { useRef, type ReactElement } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { ColorCode } from "./ColorCode";
import { usePointerPreview } from "./usePointerPreview";

export function hueAt(dx: number, dy: number, previous: number) {
  if (Math.hypot(dx, dy) < 4) return previous;
  return (Math.round((Math.atan2(dx, -dy) * 180) / Math.PI) + 360) % 360;
}
export function hueHex(hue: number) {
  const channel = (offset: number) => {
    const k = ((offset + hue / 30) % 12 + 12) % 12;
    const v = 0.52 - 0.82 * 0.48 * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * v)
      .toString(16)
      .padStart(2, "0");
  };
  return ("#" + channel(0) + channel(8) + channel(4)).toUpperCase();
}
type Props = {
  compact?: boolean;
  thickness: number;
  duration: number;
  zh: boolean;
  value: number;
  onChange: (n: number) => void;
};
export function HueWheel({ zh, compact, thickness, duration, value, onChange }: Props): ReactElement {
  const ms = useReducedMotion() ? 0 : duration;

  const lastHue = useRef(value);
  const drag = usePointerPreview(
    value,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const previous = e.type === "pointerdown" ? value : lastHue.current;
      const next = hueAt(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2, previous);
      lastHue.current = next;
      return next;
    },
    (next) => {
      if (next !== value) onChange(next);
    },
  );
  const hue = drag.current;
  const color = "hsl(" + hue + " 82% 52%)";
  const hex = hueHex(hue);
  return (
    <div className="flex w-full items-center justify-center" style={{ gap: compact ? 10 : 24 }}>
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
          if (typeof next === "number") {
            e.preventDefault();
            drag.cancel();
            const wrapped = (next + 360) % 360;
            if (wrapped !== value) onChange(wrapped);
          }
        }}
        className="relative aspect-square min-w-0 flex-1 touch-none cursor-crosshair rounded-full outline-offset-4 focus-visible:outline-2"
        style={{
          maxWidth: compact ? 154 : 232,
          background:
            "conic-gradient(in srgb, hsl(0 82% 52%),hsl(60 82% 52%),hsl(120 82% 52%),hsl(180 82% 52%),hsl(240 82% 52%),hsl(300 82% 52%),hsl(360 82% 52%))",
          boxShadow: "0 6px 16px #06091625,inset 0 1px 2px #fff6",
        }}
      >
        <span
          className="absolute grid place-items-center rounded-full bg-surface text-center"
          style={{ inset: thickness, boxShadow: "0 0 0 1px #17142227,inset 0 2px 8px #07071733" }}
        >
          <span
            className="absolute inset-[7%] rounded-full"
            style={{
              background: "repeating-conic-gradient(currentColor 0 1.4deg,transparent 1.4deg 10deg)",
              opacity: 0.48,
              maskImage: "radial-gradient(closest-side,transparent 88%,black 89%)",
            }}
          />
          <span
            className="absolute inset-[21%] grid place-items-center rounded-full"
            style={{
              backgroundColor: color,
              transition: drag.dragging ? "none" : "background-color " + ms + "ms",
            }}
          />
          <span className="relative rounded-full bg-[#071020a8] px-1.5 py-0.5 font-mono text-xs font-bold text-white">
            {hue}°
          </span>
        </span>
        <span
          className="pointer-events-none absolute inset-0"
          style={{ transform: "rotate(" + hue + "deg)" }}
        >
          <span
            className="absolute left-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_2px_#2228]"
            style={{ top: thickness / 2, backgroundColor: color }}
          />
        </span>
      </div>
      <div className="flex shrink-0 flex-col items-center">
        <span
          className="w-full rounded-xl shadow-md"
          style={{ height: compact ? 48 : 78, backgroundColor: color }}
        />
        <ColorCode key={hex} zh={zh} hex={hex} />
        <div className="flex w-full gap-1">
          {[-30, 30].map((delta) => (
            <button
              type="button"
              key={delta}
              aria-label={(zh ? "选择色相 " : "Set hue to ") + ((value + delta + 360) % 360) + "°"}
              className="h-10 flex-1 rounded-lg font-mono text-xs font-semibold focus-visible:outline-2"
              onClick={() => onChange((value + delta + 360) % 360)}
              style={{ backgroundColor: `hsl(${(hue + delta + 360) % 360} 82% 52%)` }}
            >
              <span className="rounded-md bg-black/60 px-1 text-white">
                {delta > 0 ? "+" : ""}
                {delta}°
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
