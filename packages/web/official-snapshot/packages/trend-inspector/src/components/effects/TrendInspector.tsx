"use client";

// Interaction inspired by 夏夏的AI灵感 · 七日趋势描线与查数 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/19-neumorph-chart.js
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

export const nearestDay = (fraction: number, last: number) =>
  Math.min(last, Math.max(0, Math.round(((fraction * 240 - 12) * last) / 216)));
type Props = {
  radius: number;
  duration: number;
  zh: boolean;
  values: number[];
  onSelect?: (day: number) => void;
};
export function TrendInspector({ zh, radius, duration, values, onSelect }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [index, set] = useState(0);
  const last = values.length - 1;
  const pick = (i: number) => {
    set(i);
    onSelect?.(i);
  };
  const drag = usePointerPreview(
    index,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      return nearestDay((e.clientX - r.left) / r.width, last);
    },
    pick,
  );
  const current = drag.current;
  const x = (i: number) => 12 + (216 * i) / last,
    y = (v: number) => 100 - (90 * v) / Math.max(1, ...values);
  const label =
    (zh ? "第 " + (current + 1) + " 天" : "Day " + (current + 1)) + " · " + values[current];
  return (
    <div className="w-full rounded-2xl p-4" style={controlSurface}>
      <div className="flex justify-between font-bold tabular-nums">
        <span>{zh ? "访问量" : "Visits"}</span>
        <output>{label}</output>
      </div>
      <div
        role="slider"
        aria-label={zh ? "日期" : "Day"}
        tabIndex={0}
        aria-valuenow={current + 1}
        aria-valuemin={1}
        aria-valuemax={last + 1}
        aria-valuetext={label}
        className="touch-pan-y cursor-crosshair"
        {...drag.events}
        onKeyDown={(e) => {
          const next = (
            {
              ArrowLeft: index - 1,
              ArrowDown: index - 1,
              ArrowRight: index + 1,
              ArrowUp: index + 1,
              Home: 0,
              End: last,
            } as Record<string, number>
          )[e.key];
          if (next != null) {
            e.preventDefault();
            drag.cancel();
            pick(Math.max(0, Math.min(last, next)));
          }
        }}
      >
        <svg viewBox="0 0 240 112" aria-hidden>
          {[25, 50, 75, 100].map((h) => (
            <path key={h} d={"M12 " + h + "h216"} stroke="var(--color-line)" />
          ))}
          <polyline
            points={values.map((v, i) => x(i) + "," + y(v)).join(" ")}
            fill="none"
            stroke="#14b8a6"
            strokeLinejoin="round"
            strokeWidth="3"
          />
          <g
            style={{
              transform: "translate(" + x(current) + "px," + y(values[current]) + "px)",
              transition: "transform " + (drag.dragging ? 0 : ms) + "ms",
            }}
          >
            <path d="M0 -100V100" stroke="currentColor" opacity=".45" strokeDasharray="3 3" />
            <circle r={radius} fill="#14b8a6" stroke="currentColor" strokeWidth="2" />
          </g>
        </svg>
      </div>
    </div>
  );
}
