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
  const pointer = useRef<{ id: number; shift: number } | null>(null);
  const [preview, setPreview] = useState<ReturnType<typeof elasticPosition> | null>(null);
  const { percent, offset } = preview ?? { percent: value, offset: 0 };

  function position(event: PointerEvent, start = false) {
    const node = rail.current!;
    const rect = node.getBoundingClientRect();
    const width = node.offsetWidth;
    if (!rect.width || !width) return null;
    const x = ((event.clientX - rect.left) / rect.width) * width;
    if (start) {
      // Grabbing the thumb off center should not change the volume.
      const delta = x - (value / 100) * width;
      pointer.current = { id: event.pointerId, shift: Math.abs(delta) <= 16 ? delta : 0 };
    }
    return elasticPosition(x - (pointer.current?.shift ?? 0), width, stretch);
  }

  function cancel() {
    if (!pointer.current) return;
    const { id } = pointer.current;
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
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            return;
          }
          setPreview(position(event, true));
        }}
        onPointerMove={(event) => {
          if (event.pointerId !== pointer.current?.id) return;
          const next = position(event);
          if (!next) return cancel();
          setPreview((old) =>
            old?.percent === next.percent && old.offset === next.offset ? old : next,
          );
        }}
        onPointerUp={(event) => {
          if (event.pointerId !== pointer.current?.id) return;
          const next = position(event)?.percent;
          cancel();
          if (next !== undefined && next !== value) onChange(next);
        }}
        onLostPointerCapture={(event) => {
          if (event.pointerId === pointer.current?.id) cancel();
        }}
        onPointerCancel={(event) => {
          if (event.pointerId === pointer.current?.id) cancel();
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
            const next = event.currentTarget.valueAsNumber;
            cancel();
            if (next !== value) onChange(next);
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
          className="absolute rounded-full bg-blue-500/25 motion-reduce:transition-none motion-safe:transition-[left,right,height] motion-safe:ease-[cubic-bezier(.2,1.5,.4,1)]"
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
            className="absolute top-1/2 grid size-8 -translate-1/2 place-items-center rounded-full border-4 border-white bg-blue-600 shadow-lg motion-safe:transition-transform motion-safe:duration-150"
            style={{
              left: percent + "%",
              transform: preview ? "scale(1.1)" : "none",
              transitionDuration: returnMs === 0 ? "0ms" : undefined,
            }}
          >
            <span className="h-2.5 w-1.5 border-x border-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
