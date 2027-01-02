"use client";

import { useRef, useState, type PointerEvent } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function snapAxis(value: number, grid: number) {
  if (value <= 0 || value >= 100) return value <= 0 ? 0 : 100;
  const lower = Math.floor(value / grid) * grid;
  const upper = Math.min(100, lower + grid);
  return value - lower < upper - value ? lower : upper;
}

function CableCar({ color }: { color: boolean }) {
  const ink = color ? "#222949" : "currentColor";
  const paint = (fill: string) => color ? fill : "var(--demo-panel, #1d2230)";
  return (
    <svg aria-hidden viewBox="0 0 360 224" className="absolute inset-0 size-full"
      stroke={ink} strokeWidth={color ? 1 : 1.25} strokeLinejoin="round">
      <rect width="360" height="224" fill={paint("#ffc497")} stroke="none" />
      <circle cx="102" cy="66" r="43" fill={paint("#fff3be")} stroke={color ? "none" : ink} />
      <path d="M0 130 62 89 102 111 207 52 254 92 297 64 360 109V224H0Z" fill={paint("#ed836a")} />
      <path d="m154 82 53-30 47 40-42-17-13 9-3-11Z" fill={paint("#ffe7be")} />
      <path d="M0 153 103 124 142 150 234 107 265 122 360 77V224H0Z" fill={paint("#8877aa")} />
      <path d="M0 129Q75 143 169 181L360 120V224H0Z" fill={paint("#544e83")} />
      <path d="M0 208Q230 193 360 141V224H0Z" fill={paint("#303658")} />
      {[11, 23, 38, 62, 71, 81, 99, 262, 276, 299, 322, 347].map((x, i) => (
        <path key={x} transform={`translate(${x} 226) scale(${0.65 + (i * 7 % 5) / 6})`}
          d="M-18 0 -9-20H-14L-6-36H-10L0-63 10-36H6L14-20H9L18 0Z" fill={paint(ink)} />
      ))}
      <path d="M0 83 360 0M0 89 360 6" strokeWidth="2" />
      <g transform="translate(137 54)" strokeWidth="2.6">
        <path d="M-13 3 14-3M0 0V16L10 26H-10" fill="none" />
        <rect x="-32" y="26" width="65" height="49" rx="13" fill={paint("#ff5436")} />
        {[-26, -7, 12].map(x => <rect key={x} x={x} y="33" width="15" height="22" rx="3" fill={paint("#333857")} />)}
        <path d="M-31 63H32" stroke={paint("#ffefc2")} />
      </g>
    </svg>
  );
}

export function CrosshairReveal({ grid, duration, zh }: {
  grid: number;
  duration: number;
  zh: boolean;
}) {
  const reduced = useReducedMotion();
  const [point, setPoint] = useState({ x: 60, y: 60 });
  const [preview, setPreview] = useState<typeof point | null>(null);
  const pointer = useRef<number | null>(null);
  const { x, y } = preview ?? point;
  const timing = reduced || preview ? "0ms" : `${duration}ms cubic-bezier(.2,.8,.3,1)`;

  function position(e: PointerEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (n: number) => Math.min(100, Math.max(0, n * 100));
    return { x: percent((e.clientX - rect.left) / rect.width), y: percent((e.clientY - rect.top) / rect.height) };
  }

  function cancel() {
    pointer.current = null;
    setPreview(null);
  }

  return (
    <button type="button"
      aria-label={zh ? "用方向键移动十字线，按回车展开或复原" : "Move the crosshair with arrow keys. Press Enter to reveal or reset."}
      className="relative block w-full cursor-crosshair touch-pan-y select-none rounded-xl text-ink shadow-lg outline-offset-4 focus-visible:outline-2"
      style={{ aspectRatio: "360/224" }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || pointer.current !== null) return;
        pointer.current = e.pointerId;
        e.currentTarget.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        setPreview(position(e));
      }}
      onPointerMove={(e) => { if (pointer.current === e.pointerId) setPreview(position(e)); }}
      onPointerUp={(e) => {
        if (pointer.current !== e.pointerId) return;
        const next = position(e);
        setPoint({ x: snapAxis(next.x, grid), y: snapAxis(next.y, grid) });
        cancel();
      }}
      onPointerCancel={cancel} onLostPointerCapture={cancel} onBlur={cancel}
      onClick={(e) => {
        if (e.detail === 0 && !preview) setPoint(point.x === 100 && point.y === 100
          ? { x: 60, y: 60 } : { x: 100, y: 100 });
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancel();
        if (preview) return;
        const step = (v: number, sign: number) => Math.max(0, Math.min(100,
          (sign > 0 ? Math.floor(v / grid) + 1 : Math.ceil(v / grid) - 1) * grid));
        switch (e.key) {
          case "ArrowRight": setPoint({ x: step(x, 1), y }); break;
          case "ArrowLeft": setPoint({ x: step(x, -1), y }); break;
          case "ArrowUp": setPoint({ x, y: step(y, -1) }); break;
          case "ArrowDown": setPoint({ x, y: step(y, 1) }); break;
          default: return;
        }
        e.preventDefault();
      }}>
      <span className="absolute inset-0 overflow-hidden rounded-xl border border-line">
        <span className="opacity-50"><CableCar color={false} /></span>
        <span className="absolute inset-0" style={{
          clipPath: `inset(0 ${100 - x}% ${100 - y}% 0)`, transition: `clip-path ${timing}`,
        }}><CableCar color /></span>
        <span className="absolute inset-y-0 w-px bg-ink" style={{ left: x + "%", transition: `left ${timing}` }} />
        <span className="absolute inset-x-0 h-px bg-ink" style={{ top: y + "%", transition: `top ${timing}` }} />
      </span>
      <span aria-hidden className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-move touch-none place-items-center"
        style={{ left: x + "%", top: y + "%", transition: `top ${timing}, left ${timing}` }}>
        <span className="grid size-7 place-items-center rounded-full border-2 border-white bg-[#3e42ec] text-white shadow-md">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M10 2V18M2 10H18M7 5L10 2L13 5M7 15L10 18L13 15M5 7L2 10L5 13M15 7L18 10L15 13" />
          </svg>
        </span>
      </span>
      <span aria-live="polite" className="sr-only">X {point.x}%, Y {point.y}%</span>
    </button>
  );
}
