"use client";

// Interaction inspired by 夏夏的AI灵感 · 前后对比滑杆 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/07-rm09-04.js
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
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
        if (next != null) {
          e.preventDefault();
          drag.cancel();
          set(Math.max(0, Math.min(100, next)));
          onChange?.(Math.max(0, Math.min(100, next)));
        }
      }}
      className="relative h-44 w-full touch-pan-y cursor-ew-resize overflow-hidden rounded-2xl shadow-lg"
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
      <div
        className="absolute inset-y-0 grid w-0.5 -translate-x-1/2 place-content-center bg-white"
        style={{ left: at, transition: "left " + speed + "ms" }}
      >
        <div
          className="grid place-content-center rounded-full bg-white text-lg text-slate-900 shadow-md"
          style={{ width: size, height: size }}
        >
          ↔
        </div>
      </div>
      <output className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-slate-900/80 px-2 font-mono text-xs text-white">
        {at}
      </output>
    </div>
  );
}
