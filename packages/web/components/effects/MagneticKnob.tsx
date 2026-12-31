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
          d={i % 4 ? "M80 7v4" : "M80 4v11"}
          strokeWidth={i % 4 ? 1.35 : 2.7}
          strokeLinecap="round"
          stroke={i <= level * 4 ? "var(--knob-tick)" : "currentColor"}
          opacity={i <= level * 4 ? 1 : 0.27}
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
      style={{ containerType: "inline-size" }}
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
        className="pointer-events-none absolute inset-[14%] rounded-full"
        style={{
          background:
            "repeating-conic-gradient(#090b1088 0deg .7deg,#fff3 1.1deg 1.7deg,transparent 2deg 3deg),conic-gradient(from 40deg,#636976,#222530,#b1b8c0,#1c2026,#7f8793,#636976)",
          boxShadow: "0 7px 9px #09112348,0 2px 2px #14162680,inset 0 1px 2px #fff7",
        }}
      >
        <div
          className="absolute inset-[5%] rounded-full"
          style={{
            background:
              "conic-gradient(from 36deg,#8d929b,#f0f1f2,#797982,#cdcecd,#656970,#edf0f3,#8d929b)",
            boxShadow: "0 2px 4px #0d152c70",
          }}
        />
        <div
          className="absolute inset-[7%] grid place-content-center rounded-full text-center"
          style={{
            background:
              "radial-gradient(circle at 32% 16%,var(--demo-panel,#464c55),var(--demo-inset,#1a1d24) 77%)",
            boxShadow: "inset 0 1px 2px #fff7",
          }}
        >
          <strong className="block font-medium leading-none tabular-nums" style={{ fontSize: "17cqw" }}>
            {level}
          </strong>
          <span className="mt-1 text-xs font-semibold text-muted">{label}</span>
        </div>
        <div
          data-needle=""
          className="absolute inset-0 flex justify-center motion-reduce:transition-none motion-safe:transition-transform motion-safe:ease-[cubic-bezier(.2,1.4,.4,1)]"
          style={{
            transform: "rotate(" + angle + "deg)",
            transitionDuration: (preview === null ? snapMs : 0) + "ms",
          }}
        >
          <span
            className="mt-[8%] h-[15%] w-[4%] rounded-full"
            style={{
              background: "var(--knob-tick)",
              boxShadow: "0 0 8px #ffb74c66,0 0 0 1.5px #16171a75",
            }}
          />
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-[5%] flex items-end justify-center gap-1">
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className="h-[4cqw] w-[1.6cqw] rounded-full"
            style={{
              background: i < level ? "var(--knob-tick)" : "var(--color-faint)",
              opacity: i < level ? 1 : 0.38,
            }}
          />
        ))}
      </div>
    </div>
  );
}
