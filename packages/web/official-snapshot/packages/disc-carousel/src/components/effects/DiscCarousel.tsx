"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

const records = [
  ["深海", "Deep Sea", "#24449b", "#91e3ec", "#ff663d"],
  ["落日", "Sunset", "#c44324", "#ffbc56", "#752343"],
  ["松林", "Pines", "#186958", "#c5ea84", "#135c61"],
  ["月相", "Phases", "#6740a4", "#e6bcff", "#402a89"],
  ["珊瑚", "Coral", "#ba305a", "#ffc6a5", "#ff5142"],
];

export function discStep(dx: number) {
  return dx <= -36 ? 1 : dx >= 36 ? -1 : 0;
}

function RecordFace({ index, slot, tilt }: { index: number; slot: number; tilt: number }) {
  const [, , vinyl, label, print] = records[index];
  const distance = Math.min(1, Math.abs(slot));
  const spin = slot * -135;
  return (
    <span aria-hidden className="absolute top-1/2 aspect-square w-[48%] rounded-full"
      style={{
        left: 50 + slot * 37 + "%",
        zIndex: Math.round(100 - distance * 90),
        transform: `translate(-50%, -50%) perspective(540px) rotateX(12deg) rotateY(${tilt * (.43 + .57 * distance)}deg) scale(${1 - .23 * distance})`,
        boxShadow: `-3px 3px 0 ${vinyl}, -5px 5px 1px #11152e88, -6px 7px 10px #07153642`,
        background: `repeating-radial-gradient(circle, #ffffff21 0 .6px, #00163733 .9px 1.4px, transparent 1.6px 2.6px), ${vinyl}`,
        border: "2px solid #ffffff5c",
      }}>
      <span className="absolute inset-[3%] rounded-full border border-white/25" />
      <span className="absolute inset-[20%] rounded-full border border-white/20" />
      <span className="absolute inset-0 rounded-full" style={{
        background: `conic-gradient(from ${-25 + slot * 19}deg, #080e3640, #fff9 9%, transparent 17%, #08102552 35%, #ffffff0a 48%, #fff8 59%, transparent 69%, #080e3640)`,
      }} />
      <svg viewBox="0 0 100 100" className="absolute inset-[24%] w-[52%] rounded-full"
        style={{ background: label, transform: `rotate(${spin}deg)` }}>
        <circle cx="50" cy="50" r="46" fill="none" stroke={print} strokeWidth="1.5" />
        {Array.from({ length: 9 + index * 2 }, (_, i) => (
          <path key={i} fill={print} transform={`rotate(${360 * i / (9 + index * 2)} 50 50)`}
            d={index % 2 ? "M50 39L41 10Q60 6 50 39Z" : "M50 39Q24 17 50 7Q41 20 50 39Z"} />
        ))}
        <circle cx="50" cy="50" r="9" fill={vinyl} />
        <circle cx="50" cy="50" r="5" fill="#17192c" stroke="#fff9" strokeWidth="2" />
      </svg>
    </span>
  );
}

export function DiscCarousel({ zh, tilt, duration }: {
  zh: boolean;
  tilt: number;
  duration: number;
}) {
  const reduced = useReducedMotion();
  const [position, setPosition] = useState(0);
  const [selected, select] = useState(0);
  const frame = useRef(0);
  const drag = useRef<{ id: number; x: number; from: number; moved: boolean } | null>(null);
  const suppress = useRef(false);
  const count = records.length;
  const index = ((selected % count) + count) % count;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    if (reduced) {
      cancelAnimationFrame(frame.current);
      setPosition(selected);
    }
  }, [reduced, selected]);

  function move(step: number) {
    cancelAnimationFrame(frame.current);
    const target = selected + step;
    select(target);
    if (reduced || target === position) {
      setPosition(target);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      setPosition(target + (position - target) * (1 - t) ** 3);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }

  function cancel() {
    if (!drag.current) return;
    drag.current = null;
    suppress.current = true;
    move(0);
  }

  return (
    <div className="w-full text-ink">
      <button type="button" className="relative block w-full cursor-grab touch-pan-y select-none overflow-hidden rounded-xl outline-offset-2 focus-visible:outline-2 active:cursor-grabbing"
        aria-label={zh ? "左右拖动或点按换唱片" : "Drag or tap to change records"}
        style={{ aspectRatio: "1.67" }}
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0 || drag.current) return;
          cancelAnimationFrame(frame.current);
          suppress.current = false;
          drag.current = { id: e.pointerId, x: e.clientX, from: position, moved: false };
          e.currentTarget.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x;
          if (Math.abs(dx) >= 4) start.moved = true;
          const slotWidth = e.currentTarget.getBoundingClientRect().width * .37;
          if (!reduced) setPosition(start.from - Math.max(-1, Math.min(1, dx / slotWidth)));
        }}
        onPointerUp={e => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x;
          drag.current = null;
          suppress.current = start.moved || Math.abs(dx) >= 4;
          if (suppress.current) move(discStep(dx));
        }}
        onPointerCancel={cancel} onLostPointerCapture={cancel} onBlur={cancel}
        onKeyDown={e => {
          if (e.key === "Escape") cancel();
          if (drag.current) return;
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            move(e.key === "ArrowRight" ? 1 : -1);
          }
        }}
        onClick={e => {
          if (drag.current || (e.detail && suppress.current)) return;
          const rect = e.currentTarget.getBoundingClientRect();
          move(e.detail && e.clientX < rect.left + rect.width * .3 ? -1 : 1);
        }}>
        {records.map((record, i) => {
          // Wrap out of view. The unbounded track preserves spin direction across the seam.
          const offset = i - position;
          const slot = offset - count * Math.round(offset / count);
          return <RecordFace key={record[1]} index={i} slot={slot} tilt={tilt} />;
        })}
      </button>
      <span role="status" className="mt-2 flex justify-center gap-3 text-xs font-medium">
        {records[index][zh ? 0 : 1]}
        <span className="font-mono text-muted">{index + 1} / {count}</span>
      </span>
    </div>
  );
}
