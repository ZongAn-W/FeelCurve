"use client";

// Interaction inspired by 夏夏的AI灵感 · 壁纸取色 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-loupe.js
import { useState, useRef, useEffect } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
const lensRadius = 38;

export function samplePoint(
  clientX: number,
  clientY: number,
  rect: {
    left: number;
    top: number;
    width: number;
    height: number;
  },
  previous: { x: number; y: number },
) {
  if (rect.width <= 0 || rect.height <= 0) return previous;
  const x = clamp((100 * (clientX - rect.left)) / rect.width);
  const y = clamp((100 * (clientY - rect.top)) / rect.height);
  return x === previous.x && y === previous.y ? previous : { x, y };
}
// Integer percentages land on exact source pixels, including both edges.
const width = 501,
  height = 301;
function pigment(x: number, y: number) {
  const u = x / 100,
    v = y / 100;
  const base = [255 - 175 * u, 180 - 116 * u, 64 + 191 * u];
  const wave = v - 0.5 + 0.19 * Math.sin((u - 0.5) * 6) + 0.125 * Math.sin((u - 0.5) * 10 + v * 8 - 4);
  const bands = Math.abs(wave) * 7;
  const shine = Math.pow(0.5 + 0.5 * Math.cos(bands * 6.28), 6);
  const ink = Math.min(1, Math.abs(wave) * 18) * Math.min(1, v * 6, (1 - v) * 4);
  const light = 0.25 + 0.48 * (0.5 + 0.5 * Math.sin(3.8 * bands)) + 0.32 * shine;
  const ridge = [255 - 170 * u, 95 + 68 * Math.cos(bands * 2), 68 + 185 * u];
  return base.map((c, i) =>
    Math.round(Math.min(255, c * (1 - v) * (1 - ink) + ink * (ridge[i] * light + shine * 55))),
  );
}
export function sampleColor({ x, y }: { x: number; y: number }) {
  return (
    "#" +
    pigment(x, y)
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}
let pixels: ImageData | undefined;
function paint() {
  if (pixels) return pixels;
  const data = new ImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = 4 * (y * width + x);
      data.data.set(pigment(x / 5, y / 3), offset);
      data.data[offset + 3] = 255;
    }
  }
  pixels = data;
  return data;
}
type Props = {
  compact?: boolean;
  zoom: number;
  duration: number;
  zh: boolean;
  onPick?: (hex: string) => void;
};
export function ImageMagnifier({ zh, compact, zoom, duration, onPick }: Props) {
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
  const base = useRef<HTMLCanvasElement>(null);
  const detail = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    for (const node of [base.current, detail.current])
      node?.getContext("2d")?.putImageData(paint(), 0, 0);
  }, []);
  const art = "linear-gradient(to bottom,transparent,black),linear-gradient(to right,#FFB440,#5040FF)";
  // Clamp the lens center independently of the sampled coordinates.
  const radius = compact ? lensRadius : 54;
  const cx = `clamp(${radius}px, ${x}%, 100% - ${radius}px)`;
  const cy = `clamp(${radius}px, ${y}%, 100% - ${radius}px)`;
  return (
    <div className="w-full">
      <button
        type="button"
        {...drag.events}
        aria-label={(zh ? "移动取色点" : "Move sampler") + " " + x + "%, " + y + "%"}
        className="relative block w-full touch-none cursor-crosshair overflow-hidden rounded-2xl shadow-lg outline-offset-4 focus-visible:outline-2"
        style={{ height: compact ? 138 : 221, background: art }}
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
        <canvas
          ref={base}
          aria-hidden
          width={width}
          height={height}
          className="absolute inset-0 size-full"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            clipPath: `circle(${radius}px at ${cx} ${cy})`,
            background: `repeating-linear-gradient(45deg,transparent 0 4px,#fff2 4px 5px),${hex}`,
          }}
        >
          <canvas
            ref={detail}
            width={width}
            height={height}
            className="absolute inset-0 size-full"
            style={{
              transformOrigin: `${x}% ${y}%`,
              transform: `translate(calc(${cx} - ${x}%),calc(${cy} - ${y}%)) scale(${zoom})`,
            }}
          />
        </span>
        <span
          aria-hidden
          data-lens=""
          className="pointer-events-none absolute grid -translate-1/2 place-items-center rounded-full border-[3px] border-white"
          style={{
            left: cx,
            top: cy,
            width: radius * 2,
            height: radius * 2,
            boxShadow: "inset 0 3px 9px #08082280,0 5px 16px #07051580,0 0 0 1px #232029aa",
          }}
        >
          <svg
            width={radius * 1.5}
            viewBox="0 0 64 64"
            fill="none"
            stroke="white"
            strokeWidth="1.2"
            className="opacity-90"
          >
            <path d="M22 32H6M42 32H58M32 22V6M32 42V58" />
            <circle cx="32" cy="32" r="5" />
          </svg>
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute size-2 -translate-1/2 rounded-full border border-white ring-1 ring-black"
          style={{
            left: `clamp(5px, ${x}%,100% - 5px)`,
            top: `clamp(5px, ${y}%,100% - 5px)`,
            background: hex,
          }}
        />
      </button>
      <div className="mt-2 flex items-center justify-between px-2 font-mono text-xs">
        <output className="flex items-center gap-2 font-semibold">
          <span
            className="size-5 rounded-md border border-line"
            style={{
              backgroundColor: hex,
              transition: drag.dragging ? "none" : "background-color " + ms + "ms",
            }}
          />
          {hex}
        </output>
        <span className="tabular-nums text-muted">
          {x}%, {y}%
        </span>
        <strong>{zoom}×</strong>
      </div>
    </div>
  );
}
