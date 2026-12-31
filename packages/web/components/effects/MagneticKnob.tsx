"use client";

// Interaction inspired by 夏夏的AI灵感 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/85d21c1b60ab433aefe0d83a0fb74bf4dff1591e/source/34-knob-detent.js
import { memo, useEffect, useRef, useState, type PointerEvent } from "react";

export function turnAngle(current: number, previous: number, next: number, arc: number) {
  const delta = ((next - previous + 540) % 360) - 180;
  return Math.max(-arc / 2, Math.min(arc / 2, current + delta));
}

export function dialLevel(angle: number, arc: number) {
  return Math.max(0, Math.min(12, Math.round((angle / arc + 0.5) * 12)));
}

const DialTicks = memo(function DialTicks({ arc, level }: { arc: number; level: number }) {
  return (
    <svg aria-hidden viewBox="0 0 160 160" className="absolute inset-0 size-full">
      {Array.from({ length: 49 }, (_, i) => (
        <path
          key={i}
          d={i % 4 ? "M80 6v4" : "M80 4v10"}
          strokeWidth={i % 4 ? 1 : 3}
          strokeLinecap="round"
          stroke={i <= level * 4 ? "var(--knob-tick)" : "currentColor"}
          opacity={i <= level * 4 ? 1 : 0.3}
          transform={`rotate(${(i / 48 - 0.5) * arc} 80 80)`}
        />
      ))}
    </svg>
  );
});

export function MagneticKnob({
  value,
  onChange,
  label,
  arc,
  snapMs,
}: {
  value: number;
  onChange: (value: number) => void;
  label: string;
  arc: number;
  snapMs: number;
}) {
  const dial = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    id: number;
    previous: number | null;
    angle: number;
  } | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const angle = preview ?? (value / 12 - 0.5) * arc;
  const level = dialLevel(angle, arc);

  function cancel() {
    const active = drag.current;
    if (!active) return;
    drag.current = null;
    if (dial.current?.hasPointerCapture(active.id)) dial.current.releasePointerCapture(active.id);
    setPreview(null);
  }
  useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => window.removeEventListener("blur", cancel);
  }, []);

  function read(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    if (Math.hypot(dx, dy) < rect.width * 0.12) return null;
    return (Math.atan2(dx, -dy) * 180) / Math.PI;
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || event.pointerId !== active.id) return;
    const next = read(event);
    // The angle is undefined at the center. Re-anchor on the first point
    // outside the dead zone instead of adding a spurious half-turn.
    if (next === null || active.previous === null) {
      active.previous = next;
      return;
    }
    active.angle = turnAngle(active.angle, active.previous, next, arc);
    active.previous = next;
    setPreview(active.angle);
  }

  return (
    <div
      ref={dial}
      data-demo="magnetic-knob"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={12}
      aria-valuenow={level}
      className="[--knob-tick:#f6b544] stage-light:[--knob-tick:#b45309] relative aspect-square w-full cursor-grab touch-none select-none rounded-full text-ink outline-offset-4 focus-visible:outline-2 focus-visible:outline-amber-500 active:cursor-grabbing"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || drag.current) return;
        event.currentTarget.focus({ preventScroll: true });
        const start = read(event);
        if (start === null || Math.abs(start) > arc / 2 + 6) return;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          return;
        }
        const initial = Math.max(-arc / 2, Math.min(arc / 2, start));
        drag.current = { id: event.pointerId, angle: initial, previous: start };
        setPreview(initial);
      }}
      onPointerMove={move}
      onPointerUp={(event) => {
        if (drag.current?.id !== event.pointerId) return;
        move(event);
        const next = dialLevel(drag.current.angle, arc);
        cancel();
        if (next !== value) onChange(next);
      }}
      onLostPointerCapture={(event) => {
        if (event.pointerId === drag.current?.id) cancel();
      }}
      onPointerCancel={(event) => {
        if (event.pointerId === drag.current?.id) cancel();
      }}
      onBlur={cancel}
      onKeyDown={(event) => {
        const keys: Record<string, number> = {
          ArrowRight: value + 1,
          ArrowUp: value + 1,
          ArrowLeft: value - 1,
          ArrowDown: value - 1,
          Home: 0,
          End: 12,
          Escape: value,
        };
        if (!Object.hasOwn(keys, event.key)) return;
        event.preventDefault();
        cancel();
        const next = Math.max(0, Math.min(12, keys[event.key]));
        if (next !== value) onChange(next);
      }}
    >
      <DialTicks arc={arc} level={level} />
      <div
        aria-hidden
        className="absolute inset-[14%] rounded-full bg-[conic-gradient(from_45deg,#66707a,#252932,#515866,#171a20,#66707a)] p-1 shadow-lg stage-light:bg-[conic-gradient(from_45deg,#fff,#c3cbd6,#f8fafc,#a6afbc,#fff)] stage-light:shadow-md"
      >
        <div className="grid size-full place-content-center rounded-full bg-linear-to-b from-zinc-700 to-zinc-950 stage-light:from-white stage-light:to-slate-200 stage-light:text-ink text-center text-2xl font-medium text-white tabular-nums">
          {level}
        </div>
        <div
          data-needle=""
          className="absolute inset-0 flex justify-center motion-reduce:transition-none motion-safe:transition-transform motion-safe:ease-[cubic-bezier(.2,1.4,.4,1)]"
          style={{
            transform: "rotate(" + angle + "deg)",
            transitionDuration: (preview === null ? snapMs : 0) + "ms",
          }}
        >
          <span className="mt-1 h-[18%] w-1 rounded-full bg-amber-400 stage-light:bg-amber-600" />
        </div>
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-2 text-center text-xs font-medium">
        {label}
      </span>
    </div>
  );
}
