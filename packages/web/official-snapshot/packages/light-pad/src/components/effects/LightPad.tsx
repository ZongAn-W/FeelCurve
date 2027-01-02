"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";
import { clamp } from "./motion-kit";

const neutral = { x: 50, y: 50 };
export function LightPad({
  zh,
  size,
  duration,
  compact,
}: {
  zh: boolean;
  size: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [point, set] = useState(neutral);
  const pad = usePointerPreview(
    point,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      return {
        x: clamp(Math.round((100 * (e.clientX - r.left)) / r.width), 0, 100),
        y: clamp(Math.round((100 * (e.clientY - r.top)) / r.height), 0, 100),
      };
    },
    set,
  );
  const { x, y } = pad.current;
  const value = 2700 + 38 * x + "K · " + (100 - y) + "%";
  const follow = pad.dragging ? "0ms" : ms + "ms ease-out";
  const color =
    x < 50
      ? `rgb(255 ${145 + x * 2} ${52 + 3 * x})`
      : `rgb(${255 - (x - 50) * 3} ${245 - (x - 50)} ${202 + (x - 50)})`;
  return (
    <div className="w-full" style={{ maxWidth: compact ? 254 : 338 }}>
      <div className="relative mb-3 flex items-center justify-between px-2">
        <span aria-hidden className="relative grid place-items-center">
          <span
            className="absolute h-[130%] w-[230%] rounded-full"
            style={{
              background: `radial-gradient(ellipse,${color},transparent 70%)`,
              opacity: (100 - y) * 0.008,
              transition: "opacity " + follow,
            }}
          />
          <svg className="relative" width={compact ? 36 : 56} viewBox="0 0 56 64" fill="none">
            <path
              d="M19 46Q19 41 13 34A20 20 0 1 1 43 34Q37 41 37 46Z"
              fill="var(--color-surface-3)"
              stroke="var(--color-muted)"
            />
            <path
              d="M19 46Q19 41 13 34A20 20 0 1 1 43 34Q37 41 37 46Z"
              fill={color}
              style={{ opacity: 1 - y / 100, transition: "opacity " + follow + ",fill " + follow }}
            />
            <path
              d="M25 46 20 24 25 29 28 22 31 29 36 24 31 46"
              stroke={y > 75 ? "var(--color-muted)" : "var(--demo-muted,#fff)"}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M20 50H36M21 55H35M25 60H31"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <output className="font-mono font-semibold tabular-nums" style={{ fontSize: compact ? 15 : 18 }}>
          {value}
        </output>
      </div>
      <button
        type="button"
        {...pad.events}
        aria-label={(zh ? "调节色温和亮度 " : "Adjust color temperature and brightness ") + value}
        className="relative block w-full touch-none cursor-crosshair rounded-[19px] select-none focus-visible:outline-2 focus-visible:outline-offset-4"
        style={{
          height: compact ? 108 : 161,
          background:
            "linear-gradient(#ffffff85,transparent 38%,#10152aa6 85%,#0f122be6),linear-gradient(90deg,#ff8229,#ffce7a 25%,#fff1ca 50%,#aaebff 73%,#507cff)",
          boxShadow: "inset 0 1px 2px #fff9,0 7px 20px #15133926",
        }}
        onKeyDown={(e) => {
          if (!e.key.startsWith("Arrow")) return;
          e.preventDefault();
          pad.cancel();
          set({
            x: clamp(point.x + Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft"), 0, 100),
            y: clamp(point.y + Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp"), 0, 100),
          });
        }}
        onClick={(e) => {
          if (!e.detail) {
            pad.cancel();
            set(neutral);
          }
        }}
      >
        <span
          aria-hidden
          className="absolute inset-x-0 h-px bg-white/45"
          style={{ top: y + "%", transition: "top " + follow }}
        />
        <span
          aria-hidden
          className="absolute inset-y-0 w-px bg-white/45"
          style={{ left: x + "%", transition: "left " + follow }}
        />
        <span
          aria-hidden
          className="absolute rounded-full border-[3px] border-white"
          style={{
            left: x + "%",
            top: y + "%",
            width: size,
            height: size,
            background: color,
            boxShadow: "0 1px 6px #0d164383,0 0 0 4px #1915182e",
            transform: "translate(-50%,-50%)",
            transition: "left " + follow + ",top " + follow,
          }}
        />
      </button>
    </div>
  );
}
