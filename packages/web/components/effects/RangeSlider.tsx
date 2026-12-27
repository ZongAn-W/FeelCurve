"use client";

// Interaction inspired by 夏夏的AI灵感 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/33-slider-range.js
import { useEffect, useRef, useState, type PointerEvent } from "react";

export type PriceRange = [number, number];
const MAX = 1200;

// Round the gap up so both thumbs can always stop on a tick.
export function fitRange([low, high]: PriceRange, step: number, minGap: number): PriceRange {
  const gap = Math.ceil(minGap / step) * step;
  const start = Math.max(0, Math.min(MAX - gap, Math.round(low / step) * step));
  return [start, Math.max(start + gap, Math.min(MAX, Math.round(high / step) * step))];
}

export function RangeSlider({
  value,
  onChange,
  step,
  minGap,
  labels,
  currency,
}: {
  value: PriceRange;
  onChange: (value: PriceRange) => void;
  step: number;
  minGap: number;
  labels: [string, string];
  currency: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; index: number; shift: number } | null>(null);
  const [preview, setPreview] = useState<PriceRange | null>(null);
  const range = fitRange(preview ?? value, step, minGap);
  const gap = Math.ceil(minGap / step) * step;
  const min = [0, range[0] + gap];
  const max = [range[1] - gap, MAX];
  const percent = (n: number) => (100 * n) / MAX + "%";

  function cancel() {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    if (rail.current?.hasPointerCapture(active.id)) rail.current.releasePointerCapture(active.id);
    setPreview(null);
  }

  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, []);

  function moved(index: number, amount: number): PriceRange {
    const next: PriceRange = [...range];
    next[index] = Math.max(min[index], Math.min(max[index], Math.round(amount / step) * step));
    return next;
  }

  function update(event: PointerEvent, commit = false) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    const rect = rail.current!.getBoundingClientRect();
    const next = moved(
      active.index,
      ((event.clientX - rect.left - active.shift) / rect.width) * MAX,
    );
    if (!commit) return setPreview(next);
    cancel();
    if (next[0] !== value[0] || next[1] !== value[1]) onChange(next);
  }

  return (
    <div data-demo="range-slider" className="w-full select-none px-5 text-ink">
      <div className="flex justify-between text-xl font-semibold tabular-nums">
        {range.map((amount, index) => (
          <div key={index} className={index ? "text-right" : undefined}>
            <div className="text-xs font-normal text-muted">{labels[index]}</div>
            {currency}
            {amount}
          </div>
        ))}
      </div>
      <div
        ref={rail}
        className="relative flex h-20 cursor-ew-resize touch-pan-y items-center"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || drag.current) return;
          event.preventDefault();
          const rect = event.currentTarget.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const index = x < ((range[0] + range[1]) / (2 * MAX)) * rect.width ? 0 : 1;
          const delta = x - (range[index] / MAX) * rect.width;
          event.currentTarget.querySelectorAll("input")[index].focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, index, shift: Math.abs(delta) <= 14 ? delta : 0 };
          update(event);
        }}
        onPointerMove={(event) => update(event)}
        onPointerUp={(event) => update(event, true)}
        onPointerCancel={(event) => {
          if (event.pointerId === drag.current?.id) cancel();
        }}
        onLostPointerCapture={(event) => {
          if (event.pointerId === drag.current?.id) cancel();
        }}
      >
        <div aria-hidden className="absolute inset-x-0 flex h-10 items-end justify-between">
          {Array.from({ length: 41 }, (_, i) => (
            <i
              key={i}
              className={
                i * 30 >= range[0] && i * 30 <= range[1]
                  ? "w-1 rounded-t bg-teal-500"
                  : "w-1 rounded-t bg-current opacity-15"
              }
              style={{
                height:
                  6 +
                  Math.round(27 * (1 - Math.abs(i - 16) / 26) * (0.75 + 0.25 * Math.cos(i / 2))),
              }}
            />
          ))}
        </div>
        <div
          aria-hidden
          className="absolute top-[60px] h-1 rounded-full bg-teal-500"
          style={{ left: percent(range[0]), width: percent(range[1] - range[0]) }}
        />
        {range.map((amount, index) => (
          <div
            key={index}
            className="absolute top-[62px] -translate-1/2 focus-within:z-10"
            style={{ left: percent(amount) }}
          >
            <input
              type="range"
              className="peer pointer-events-none sr-only"
              aria-label={labels[index]}
              aria-valuetext={currency + amount}
              min={min[index]}
              max={max[index]}
              step={step}
              value={amount}
              onBlur={cancel}
              onKeyDown={(event) => {
                if (event.key === "Escape") cancel();
              }}
              onChange={(event) => {
                cancel();
                onChange(moved(index, event.currentTarget.valueAsNumber));
              }}
            />
            <div className="size-6 rounded-full border-[5px] border-teal-600 bg-white shadow-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-500 motion-reduce:transition-none motion-safe:transition-transform peer-focus:scale-110" />
          </div>
        ))}
      </div>
    </div>
  );
}
