"use client";

// Interaction inspired by 夏夏的AI灵感 · 前后对比滑杆 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/07-rm09-04.js
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

type Props = {
  size: number;
  duration: number;
  zh: boolean;
  image: string;
  onChange?: (percent: number) => void;
};
export function ImageComparison({ zh, size, duration, image, onChange }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [percent, set] = useState(50);
  const drag = usePointerPreview(
    percent,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      return Math.min(100, Math.max(0, Math.round((100 * (e.clientX - r.left)) / r.width)));
    },
    (n) => {
      set(n);
      onChange?.(n);
    },
  );
  const at = drag.current + "%";
  const speed = drag.dragging ? 0 : ms;
  return (
    <div
      role="slider"
      aria-label={zh ? "原图占比" : "Original image share"}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={drag.current}
      aria-valuetext={at}
      tabIndex={0}
      {...drag.events}
      onKeyDown={(e) => {
        const next = (
          {
            ArrowLeft: percent - 1,
            ArrowDown: percent - 1,
            ArrowRight: percent + 1,
            ArrowUp: percent + 1,
            Home: 0,
            End: 100,
          } as Record<string, number>
        )[e.key];
        if (typeof next === "number") {
          e.preventDefault();
          drag.cancel();
          set(Math.max(0, Math.min(100, next)));
          onChange?.(Math.max(0, Math.min(100, next)));
        }
      }}
      className="relative aspect-[8/5] w-full touch-pan-y cursor-ew-resize overflow-hidden rounded-[20px] shadow-lg outline-offset-4 select-none focus-visible:outline-2"
    >
      <div className="absolute inset-0" style={{ background: image, filter: "grayscale(1)" }} />
      <div
        className="absolute inset-0"
        style={{
          background: image,
          clipPath: "inset(0 " + (100 - drag.current) + "% 0 0)",
          transition: "clip-path " + speed + "ms",
        }}
      />
      <span
        className="absolute top-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white"
        style={{ opacity: drag.current > 32 ? 1 : 0, transition: "opacity " + Math.min(ms, 120) + "ms" }}
      >
        {zh ? "原图" : "Original"}
      </span>
      <span
        className="absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white"
        style={{ opacity: drag.current < 68 ? 1 : 0, transition: "opacity " + Math.min(ms, 120) + "ms" }}
      >
        {zh ? "黑白" : "B&W"}
      </span>
      <span
        className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-md"
        style={{ left: at, transition: "left " + speed + "ms" }}
      />
      <span
        className="absolute top-1/2 grid -translate-1/2 place-items-center rounded-full bg-white text-slate-900"
        style={{
          width: size,
          height: size,
          left: `clamp(${size / 2 + 3}px,${at},100% - ${size / 2 + 3}px)`,
          transition: "left " + speed + "ms",
          boxShadow: "0 2px 10px #07102060,inset 0 -2px 3px #74819445",
        }}
      >
        <svg
          width="65%"
          viewBox="0 0 26 20"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.3"
        >
          <path d="m9 5-5 5 5 5m8-10 5 5-5 5" />
        </svg>
      </span>
      <output
        className="absolute bottom-2 -translate-x-1/2 rounded-lg bg-slate-950/75 px-2 py-0.5 font-mono text-xs text-white"
        style={{ left: `clamp(32px,${at},100% - 32px)`, transition: "left " + speed + "ms" }}
      >
        {at}
      </output>
    </div>
  );
}
