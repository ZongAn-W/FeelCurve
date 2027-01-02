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

export function moveRangeThumb(
  range: PriceRange, index: number, amount: number, step: number, gap: number,
): PriceRange {
  const tick = Math.round(amount / step) * step;
  return index === 0
    ? [Math.max(0, Math.min(range[1] - gap, tick)), range[1]]
    : [range[0], Math.min(MAX, Math.max(range[0] + gap, tick))];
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
  const [preview, setPreview] = useState<{ range: PriceRange; index: number } | null>(null);
  const committed = fitRange(value, step, minGap);
  const range = preview?.range ?? committed;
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

  // A new grid invalidates both the preview and the original grab point.
  const [lower, upper] = value;
  useEffect(() => {
    cancel();
  }, [step, minGap, lower, upper]);

  function update(event: PointerEvent, commit = false) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;
    const rect = rail.current!.getBoundingClientRect();
    if (!rect.width) return cancel();
    const next = moveRangeThumb(
      committed, active.index, ((event.clientX - rect.left) / rect.width - active.shift) * MAX,
      step, gap,
    );
    if (!commit) {
      setPreview((old) =>
        old && old.range[0] === next[0] && old.range[1] === next[1]
          ? old
          : { index: active.index, range: next },
      );
      return;
    }
    cancel();
    if (next[0] !== committed[0] || next[1] !== committed[1]) onChange(next);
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
          if (!rect.width) return;
          const x = event.clientX - rect.left;
          const midpoint = ((range[0] + range[1]) / (2 * MAX)) * rect.width;
          const index = x < midpoint ? 0 : 1;
          const delta = x - (range[index] / MAX) * rect.width;
          event.currentTarget.querySelectorAll("input")[index].focus({ preventScroll: true });
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            return;
          }
          const grip = Math.min(14, ((range[1] - range[0]) * rect.width) / (2 * MAX));
          drag.current = {
            id: event.pointerId, index,
            shift: Math.abs(delta) <= grip ? delta / rect.width : 0,
          };
          setPreview({
            index,
            range: Math.abs(delta) <= grip
              ? committed
              : moveRangeThumb(committed, index, (x / rect.width) * MAX, step, gap),
          });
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
            data-range-thumb={index}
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
                onChange(moveRangeThumb(committed, index, event.currentTarget.valueAsNumber, step, gap));
              }}
            />
            <div
              data-active={preview?.index === index || undefined}
              className="size-6 rounded-full border-[5px] border-teal-600 bg-white shadow-md data-[active=true]:ring-4 data-[active=true]:ring-teal-500/20 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-500 motion-reduce:transition-none motion-safe:transition-transform motion-safe:peer-focus:scale-110" />
          </div>
        ))}
      </div>
    </div>
  );
}
