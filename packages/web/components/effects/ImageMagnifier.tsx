"use client";

// Interaction inspired by 夏夏的AI灵感 · 壁纸取色 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-loupe.js
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
const lensRadius = 38;

export function samplePoint(clientX: number, clientY: number, rect: {
  left: number; top: number; width: number; height: number;
}, previous: { x: number; y: number }) {
  if (rect.width <= 0 || rect.height <= 0) return previous;
  const x = clamp((100 * (clientX - rect.left)) / rect.width);
  const y = clamp((100 * (clientY - rect.top)) / rect.height);
  return x === previous.x && y === previous.y ? previous : { x, y };
}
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
    (e) => samplePoint(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect(), point),
    (p) => {
      set(p);
      onPick?.(sampleColor(p));
    },
  );
  const { x, y } = drag.current;
  const hex = sampleColor(drag.current);
  const move = (dx: number, dy: number) => {
    const p = { x: clamp(point.x + dx), y: clamp(point.y + dy) };
    if (p.x === point.x && p.y === point.y) return;
    set(p);
    onPick?.(sampleColor(p));
  };
  // Clamp the lens center independently of the sampled coordinates.
  const lensX = `clamp(${lensRadius}px, ${x}%, 100% - ${lensRadius}px)`;
  const lensY = `clamp(${lensRadius}px, ${y}%, 100% - ${lensRadius}px)`;
  // Explicit gradient stops extend the nearest edge color into the lens
  // when its center is offset from the pointer at a corner.
  const magnified =
    `linear-gradient(to bottom in srgb, transparent calc(${lensY} - ${y * zoom}%), black calc(${lensY} + ${(100 - y) * zoom}%)),` +
    `linear-gradient(to right in srgb, #FFB440 calc(${lensX} - ${x * zoom}%), #5040FF calc(${lensX} + ${(100 - x) * zoom}%))`;
  const art =
    "linear-gradient(to bottom in srgb,transparent,rgba(0,0,0,1)),linear-gradient(to right in srgb,#FFB440,#5040FF)";
  return (
    <div className="w-full">
      <button
        type="button"
        {...drag.events}
        aria-label={(zh ? "移动取色点" : "Move sampler") + " " + x + "%, " + y + "%"}
        className="relative block h-36 w-full touch-none cursor-crosshair overflow-hidden rounded-2xl shadow-lg outline-offset-4 focus-visible:outline-2"
        style={{ background: art }}
        onKeyDown={(e) => {
          const dirs: Record<string, [number, number]> = {
            ArrowUp: [0, -5],
            ArrowDown: [0, 5],
            ArrowLeft: [-5, 0],
            ArrowRight: [5, 0],
          };
          if (Object.hasOwn(dirs, e.key)) {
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
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath: `circle(${lensRadius}px at ${lensX} ${lensY})`,
            background: magnified,
          }}
        />
        <span
          aria-hidden
          data-lens=""
          className="pointer-events-none absolute grid -translate-1/2 place-items-center rounded-full border-[3px] border-white shadow-lg"
          style={{ left: lensX, top: lensY, width: lensRadius * 2, height: lensRadius * 2 }}
        >
          <span className="size-2 rounded-full border border-white ring-1 ring-black" />
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute size-2 -translate-1/2 rounded-full border border-white ring-1 ring-black"
          style={{
            left: `clamp(9px, ${x}%, 100% - 9px)`,
            top: `clamp(9px, ${y}%, 100% - 9px)`,
            backgroundColor: hex,
          }}
        />
      </button>
      <output className="mt-2 flex items-center justify-center gap-2 font-mono">
        <span
          className="size-4 rounded-full border border-line"
          style={{ background: hex, transition: drag.dragging || !ms ? "none" : `background-color ${ms}ms` }}
        />
        {hex}
      </output>
    </div>
  );
}
