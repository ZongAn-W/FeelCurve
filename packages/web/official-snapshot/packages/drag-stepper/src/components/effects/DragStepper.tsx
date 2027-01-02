"use client";

// Interaction inspired by 夏夏的AI灵感, episode 38, item 04 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/38-count-drag.js
import { controlSurface, controlWell } from "./control-surfaces";
import { useEffect, useRef, useState, type PointerEvent } from "react";

type DragStepperProps = {
  value: number;
  onChange: (value: number) => void;
  distance: number;
  returnMs: number;
  step: number;
  labels: { quantity: string; decrease: string; increase: string };
};

export function stepperValue(value: number, dx: number, distance: number, step: number) {
  if (Math.abs(dx) < distance) return value;
  return Math.max(0, Math.min(99, value + Math.sign(dx) * step));
}

// Narrow rails compress only the drawing. Measure gestures in CSS pixels.
const position = (px: number) => `calc(50% + clamp(0px, 50% - 32px, 64px) * ${px / 64})`;

const ticks = Array.from({ length: 17 }, (_, i) => (
  <span
    key={i}
    className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-current/30"
    style={{ left: position((i - 8) * 8) }}
  />
));

export function DragStepper({ value, onChange, distance, returnMs, step, labels }: DragStepperProps) {
  const drag = useRef<{ id: number; x: number } | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState<number | null>(null);
  const dx = offset ?? 0;
  const progress = Math.min(1, Math.abs(dx) / distance);
  const preview = stepperValue(value, dx, distance, step);
  const lower = Math.max(0, value - step);
  const higher = Math.min(99, value + step);

  function cancel() {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    setOffset(null);
    if (rail.current?.hasPointerCapture(active.id)) {
      rail.current.releasePointerCapture(active.id);
    }
  }

  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, []);

  function commit(next: number) {
    cancel();
    if (next !== value) onChange(next);
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    event.currentTarget.focus({ preventScroll: true });
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
    drag.current = { id: event.pointerId, x: event.clientX };
    setOffset(0);
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (active?.id !== event.pointerId) return;
    // Release can land on the other side of a tick after the last move.
    commit(stepperValue(value, event.clientX - active.x, distance, step));
  }

  function abort(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) cancel();
  }

  function button(increase: boolean) {
    const next = increase ? higher : lower;
    return (
      <button
        type="button"
        aria-label={increase ? labels.increase : labels.decrease}
        disabled={next === value}
        onClick={() => commit(next)}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-current/10 focus-visible:outline-2 active:bg-current/15 disabled:cursor-default disabled:opacity-30"
      >
        <svg
          aria-hidden
          width="20"
          height="20"
          viewBox="0 0 20 20"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <path d="M3 10h14" />
          {increase && <path d="M10 3v14" />}
        </svg>
      </button>
    );
  }

  return (
    <div
      data-demo="drag-stepper"
      className="flex w-full items-center gap-1 rounded-full p-2 select-none"
      style={{ ...controlSurface, color: "var(--color-ink, CanvasText)" }}
    >
      {button(false)}
      <div
        ref={rail}
        style={{ background: controlWell }}
        role="spinbutton"
        tabIndex={0}
        aria-label={labels.quantity}
        aria-valuemin={0}
        aria-valuemax={99}
        aria-valuenow={value}
        onPointerDown={start}
        onPointerMove={(event) => {
          const active = drag.current;
          if (active?.id === event.pointerId) setOffset(Math.max(-64, Math.min(64, event.clientX - active.x)));
        }}
        onPointerUp={finish}
        onPointerCancel={abort}
        onLostPointerCapture={abort}
        onBlur={cancel}
        onKeyDown={(event) => {
          switch (event.key) {
            case "Escape": cancel(); break;
            case "ArrowUp": case "ArrowRight": commit(higher); break;
            case "ArrowDown": case "ArrowLeft": commit(lower); break;
            case "Home": commit(0); break;
            case "End": commit(99); break;
            default: return;
          }
          event.preventDefault();
        }}
        className="relative h-16 min-w-0 flex-1 [container-type:inline-size] cursor-grab touch-pan-y rounded-full focus-visible:outline-2 active:cursor-grabbing"
      >
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {ticks}
          {[-distance, distance].map((tick) => (
            <span
              key={tick}
              className="absolute inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-current/60"
              style={{
                left: position(tick),
                backgroundColor: tick * dx > 0 && preview !== value ? "#16a085" : undefined,
                transform: `scaleY(${tick * dx > 0 ? 0.65 + progress * 0.35 : 0.65})`,
              }}
            />
          ))}
          <span
            data-stepper-handle
            className="absolute top-2 left-1/2 flex h-12 w-16 -translate-x-1/2 items-center justify-evenly rounded-full text-2xl font-semibold text-white tabular-nums shadow-sm transition-transform ease-out motion-reduce:transition-none"
            style={{
              // Use the resting rail width for the drawing, even on narrow cards.
              transform: `translateX(calc(clamp(0px, 50cqi - 32px, 64px) * ${dx / 64}))`,
              transitionDuration: offset === null ? `${returnMs}ms` : "0ms",
              background: preview === value ? "#354566" : "#096957",
            }}
          >
            <span className="h-3 w-1 rounded-sm border-x border-white/60" />
            {preview}
            <span className="h-3 w-1 rounded-sm border-x border-white/60" />
          </span>
        </div>
      </div>
      {button(true)}
      <output className="sr-only">{labels.quantity} {value}</output>
    </div>
  );
}
