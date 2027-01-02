"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

export function ApertureControl({
  zh,
  angle,
  duration,
  compact,
}: {
  zh: boolean;
  angle: number;
  duration: number;
  compact?: boolean;
}) {
  const [value, set] = useState(4);
  const ms = useReducedMotion() ? 0 : duration;
  const dial = usePointerPreview(
    value,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const deg =
        (Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180) / Math.PI;
      return Math.min(8, Math.max(2, Math.round(5 + deg / 40)));
    },
    set,
  );
  const n = dial.current;
  const t = (n - 2) / 6;
  const radius = 34 - 23 * t;
  const turn = ms && !dial.dragging ? ms + "ms cubic-bezier(.2,.74,.22,1)" : "0ms";
  // Adjacent blades share a radial seam and leave a regular octagonal opening.
  const point = (r: number, deg: number) =>
    (50 + r * Math.sin((deg * Math.PI) / 180)).toFixed(3) +
    "% " +
    (50 - r * Math.cos((deg * Math.PI) / 180)).toFixed(3) +
    "%";
  const blade =
    "polygon(" + [point(radius, 0), point(radius, 45), point(70, 91), point(70, 46)].join(",") + ")";
  return (
    <div className="flex w-full flex-col items-center gap-1">
      <div
        {...dial.events}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.preventDefault();
          e.currentTarget.parentElement?.querySelector("input")?.focus({ preventScroll: true });
          dial.events.onPointerDown(e);
        }}
        className="relative aspect-square max-w-full touch-none cursor-crosshair rounded-full select-none"
        style={{
          width: compact ? 156 : 246,
          background:
            "repeating-conic-gradient(#ffffff38 0 .25deg,transparent .28deg 1.6deg),conic-gradient(#23262a,#939598,#16171b,#5c626b,#22262d)",
          boxShadow: "0 8px 14px #080c1638,inset 0 1px 2px #ffffff9c",
        }}
      >
        <div className="absolute inset-[3%] rounded-full bg-[#18191d] shadow-[inset_0_1px_2px_#000]" />
        <svg aria-hidden viewBox="0 0 240 240" className="absolute inset-0 h-full w-full">
          {Array.from({ length: 61 }, (_, i) => (
            <path
              key={i}
              d={i % 10 ? "M120 12v4" : "M120 11v8"}
              transform={"rotate(" + (i * 4 - 120) + " 120 120)"}
              stroke={i === (n - 2) * 10 ? "#ffa45a" : "#a8acb0"}
              strokeWidth={i % 10 ? 1 : 2}
            />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <text
              key={i}
              x="120"
              y="34"
              transform={"rotate(" + (i * 40 - 120) + " 120 120)"}
              textAnchor="middle"
              fontWeight="600"
              fontSize="14"
              fill={n === i + 2 ? "#ffa45a" : "#fff"}
            >
              {i + 2}
            </text>
          ))}
          <text x="120" y="220" textAnchor="middle" fontSize="18" fill="#fff">
            ƒ / {n}
          </text>
        </svg>
        <div
          className="absolute inset-[17%] overflow-hidden rounded-full"
          style={{
            background: "radial-gradient(circle at 32% 27%,#fff4ac,#ff9562 40%,#e75732 68%,#6f2336)",
            boxShadow: "0 0 0 3px #050508,0 0 0 4px #727578",
          }}
        >
          <div
            className="absolute inset-0"
            style={{ transform: "rotate(" + angle * t + "deg)", transition: "transform " + turn }}
          >
            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                className="absolute inset-0"
                style={{ transform: "rotate(" + i * 45 + "deg)" }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    clipPath: blade,
                    background: "linear-gradient(158deg,#85888c,#40434a 27%,#191b20 64%)",
                    transition: "clip-path " + turn,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 rounded-full shadow-[inset_0_5px_12px_#000b]" />
        </div>
      </div>
      <label className="flex items-center gap-3 font-mono text-sm font-bold">
        <span>f/{n}</span>
        <input
          type="range"
          onKeyDownCapture={dial.events.onKeyDownCapture}
          onBlur={dial.cancel}
          aria-label={zh ? "光圈" : "Aperture"}
          min={2}
          max={8}
          value={n}
          aria-valuetext={"f/" + n}
          className="h-8 w-32 cursor-pointer accent-[#ff8848]"
          onChange={(e) => set(+e.target.value)}
        />
      </label>
    </div>
  );
}
