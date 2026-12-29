"use client";

// Interaction inspired by 夏夏的AI灵感 · 壁纸取色 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-loupe.js
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
export function sampleColor({ x, y }: { x: number; y: number }) {
  return (
    "#" +
    [255, 180, 64]
      .map((v, i) =>
        Math.round((v + (([80, 64, 255][i] - v) * x) / 100) * (1 - y / 100))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase()
  );
}
type Props = { zoom: number; duration: number; zh: boolean; onPick?: (hex: string) => void };
export function ImageMagnifier({ zh, zoom, duration, onPick }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [point, set] = useState({ x: 50, y: 50 });
  const drag = usePointerPreview(
    point,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      return {
        x: clamp((100 * (e.clientX - r.left)) / r.width),
        y: clamp((100 * (e.clientY - r.top)) / r.height),
      };
    },
    (p) => {
      set(p);
      onPick?.(sampleColor(p));
    },
  );
  const { x, y } = drag.current;
  const hex = sampleColor(drag.current);
  const move = (dx: number, dy: number) => {
    const p = { x: clamp(point.x + dx), y: clamp(point.y + dy) };
    set(p);
    onPick?.(sampleColor(p));
  };
  const art =
    "linear-gradient(to bottom in srgb,transparent,rgba(0,0,0,1)),linear-gradient(to right in srgb,#FFB440,#5040FF)";
  return (
    <div className="w-full">
      <button
        type="button"
        {...drag.events}
        aria-label={(zh ? "移动取色点" : "Move sampler") + " " + x + "%, " + y + "%"}
        className="relative block h-36 w-full touch-none cursor-crosshair overflow-hidden rounded-2xl shadow-lg"
        style={{ background: art }}
        onKeyDown={(e) => {
          const dirs: Record<string, [number, number]> = {
            ArrowUp: [0, -5],
            ArrowDown: [0, 5],
            ArrowLeft: [-5, 0],
            ArrowRight: [5, 0],
          };
          if (dirs[e.key]) {
            e.preventDefault();
            drag.cancel();
            move(...dirs[e.key]);
          }
        }}
        onClick={(e) => {
          if (e.detail === 0) move(point.x === 100 ? -100 : 5, 0);
        }}
      >
        <span
          className="absolute inset-0"
          style={{ clipPath: "circle(38px at " + x + "% " + y + "%)" }}
        >
          <span
            className="absolute inset-0"
            style={{
              background: art,
              transform: "scale(" + zoom + ")",
              transformOrigin: x + "% " + y + "%",
            }}
          />
        </span>
        <span
          className="absolute grid size-[76px] -translate-1/2 place-items-center rounded-full border-[3px] border-white shadow-lg"
          style={{ left: x + "%", top: y + "%" }}
        >
          <span className="size-2 rounded-full border border-white ring-1 ring-black" />
        </span>
      </button>
      <output className="mt-2 flex items-center justify-center gap-2 font-mono">
        <span
          className="size-4 rounded-full border border-line"
          style={{ background: hex, transition: "background-color " + ms + "ms" }}
        />
        {hex}
      </output>
    </div>
  );
}
