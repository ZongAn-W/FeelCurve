"use client";

// Interaction inspired by 夏夏的AI灵感 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/33-slider-elastic.js
import { useEffect, useRef, useState, type PointerEvent } from "react";

type Props = {
  value: number;
  onChange: (value: number) => void;
  label: string;
  stretch: number;
  returnMs: number;
};

export function elasticPosition(x: number, width: number, stretch: number) {
  const inside = Math.max(0, Math.min(width, x));
  const excess = x - inside;
  return {
    percent: Math.round((100 * inside) / Math.max(1, width)),
    offset: (stretch * excess) / (Math.abs(excess) + 40),
  };
}

export function ElasticSlider({ value, onChange, label, stretch, returnMs }: Props) {
  const rail = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pointer = useRef<number | null>(null);
  const [preview, setPreview] = useState<ReturnType<typeof elasticPosition> | null>(null);
  const { percent, offset } = preview ?? { percent: value, offset: 0 };

  function position(event: PointerEvent) {
    const rect = rail.current!.getBoundingClientRect();
    return elasticPosition(event.clientX - rect.left, rect.width, stretch);
  }

  function cancel() {
    const id = pointer.current;
    if (id === null) return;
    pointer.current = null;
    if (rail.current?.hasPointerCapture(id)) rail.current.releasePointerCapture(id);
    setPreview(null);
  }

  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, []);

  return (
    <div data-demo="elastic-slider" className="w-full select-none text-ink">
      <div className="flex items-baseline justify-between px-6 text-sm font-medium">
        {label}
        <span className="text-2xl tabular-nums">{percent}%</span>
      </div>
      <div
        ref={rail}
        className="relative mx-8 flex h-16 cursor-ew-resize touch-pan-y items-center rounded-lg has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue-500"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || pointer.current !== null) return;
          event.preventDefault();
          input.current?.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          pointer.current = event.pointerId;
          setPreview(position(event));
        }}
        onPointerMove={(event) => {
          if (event.pointerId === pointer.current) setPreview(position(event));
        }}
        onPointerUp={(event) => {
          if (event.pointerId !== pointer.current) return;
          const next = position(event).percent;
          cancel();
          if (next !== value) onChange(next);
        }}
        onLostPointerCapture={(event) => {
          if (event.pointerId === pointer.current) cancel();
        }}
        onPointerCancel={(event) => {
          if (event.pointerId === pointer.current) cancel();
        }}
      >
        <input
          ref={input}
          className="pointer-events-none sr-only"
          type="range"
          aria-label={label}
          aria-valuetext={percent + "%"}
          value={percent}
          min={0}
          max={100}
          onBlur={cancel}
          onKeyDown={(event) => {
            if (event.key === "Escape") cancel();
          }}
          onChange={(event) => {
            cancel();
            onChange(event.currentTarget.valueAsNumber);
          }}
        />
        <div aria-hidden className="absolute inset-x-0 flex justify-between">
          {Array.from({ length: 21 }, (_, i) => (
            <i
              key={i}
              className="w-px self-center bg-current opacity-25"
              style={{ height: i % 5 ? 14 : 24 }}
            />
          ))}
        </div>
        <div
          aria-hidden
          data-elastic-track=""
          className="absolute rounded-full bg-blue-500/25 motion-reduce:transition-none motion-safe:transition-all motion-safe:ease-[cubic-bezier(.2,1.5,.4,1)]"
          style={{
            left: Math.min(0, offset),
            right: -Math.max(0, offset),
            height: 10 - Math.abs(offset) / 6,
            transitionDuration: (preview ? 0 : returnMs) + "ms",
          }}
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-indigo-500 to-sky-400"
            style={{ width: percent + "%" }}
          />
          <div
            className="absolute top-1/2 grid size-8 -translate-1/2 place-items-center rounded-full border-4 border-white bg-blue-600 shadow-lg"
            style={{ left: percent + "%" }}
          >
            <span className="h-2.5 w-1.5 border-x border-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
