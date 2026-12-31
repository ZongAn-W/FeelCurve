"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function ticketReady(dx: number, threshold: number) {
  return dx >= threshold;
}

// Both edges use the same teeth, so the cut closes without a gap.
const teeth = Array.from({ length: 41 }, (_, i) => i);
const ticketEdge = teeth.map(i => `${i % 2 ? "100%" : "calc(100% - 4px)"} ${i * 2.5}%`).join(",");
const stubEdge = teeth.map(i => `${i % 2 ? 4 : 0}px ${100 - i * 2.5}%`).join(",");

export function TearOffTicket({
  zh, threshold, duration, compact,
}: {
  zh: boolean;
  threshold: number;
  duration: number;
  compact?: boolean;
}) {
  const reduced = useReducedMotion();
  const drag = useRef<{ id: number; x: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [torn, setTorn] = useState(false);
  const [pull, setPull] = useState<number | null>(null);
  const progress = torn ? 1 : Math.min(1, Math.max(0, pull ?? 0) / threshold);
  const pulling = pull !== null;
  const ready = ticketReady(pull ?? 0, threshold);
  const transition = reduced || pulling ? "none" : `transform ${duration}ms cubic-bezier(.2,.82,.23,1.16)`;
  const action = torn ? (zh ? "复原" : "Reset") : ready ? (zh ? "松手撕下" : "Release") : (zh ? "向右拉" : "Pull");
  const paper = "var(--demo-panel, #25283a)";

  function cancel() {
    if (!drag.current) return;
    drag.current = null;
    suppressClick.current = true;
    setPull(null);
  }

  return (
    <div className="relative flex w-full select-none text-ink" style={{
      height: compact ? 126 : 162, paddingRight: 26, filter: "drop-shadow(0 6px 10px #12122c24)",
    }}>
      <div className="relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-l-xl p-4"
        style={{
          marginRight: -4, background: paper,
          clipPath: `polygon(0 0, ${ticketEdge}, 0 100%)`,
          transform: `translateX(${torn && !reduced ? -5 : 0}px)`, transition,
        }}>
        <svg aria-hidden viewBox="0 0 120 120" className="absolute -bottom-5 -right-4 h-[86%]" fill="none">
          {Array.from({ length: 15 }, (_, i) => (
            <ellipse key={i} cx="60" cy="60" rx="56" ry="21" transform={`rotate(${i * 12} 60 60)`}
              stroke={i % 2 ? "#eb6842" : "#8771f2"} strokeWidth="1.6" />
          ))}
        </svg>
        <strong className="relative text-left leading-tight" style={{ fontSize: compact ? 18 : 24 }}>
          {zh ? "夜场通票" : "Night pass"}
        </strong>
        <span role="status" className="relative self-start rounded-md px-1.5 py-1 font-mono text-xs font-bold"
          style={{ background: paper }}>
          {torn ? (zh ? "已检票" : "Admitted") : "19:30"}
        </span>
      </div>
      <button type="button" aria-pressed={torn} aria-label={zh ? "撕取票根" : "Tear off stub"}
        className="relative w-[28%] min-w-[70px] touch-pan-y cursor-grab rounded-r-xl outline-offset-4 focus-visible:outline-2 active:cursor-grabbing"
        style={{ transformOrigin: "bottom left", transition,
          transform: reduced ? `translateX(${torn ? 12 : 0}px)` :
            `translate(${torn ? 11 : 0}px,${torn ? 9 : 0}px) rotate(${progress * 7}deg)`,
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || drag.current) return;
          suppressClick.current = false;
          if (torn) return;
          e.currentTarget.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { id: e.pointerId, x: e.clientX, moved: false };
          setPull(0);
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x;
          if (Math.abs(dx) >= 3) start.moved = true;
          setPull(dx);
        }}
        onPointerUp={(e) => {
          const start = drag.current;
          if (!start || start.id !== e.pointerId) return;
          const dx = e.clientX - start.x;
          suppressClick.current = start.moved || Math.abs(dx) >= 3;
          drag.current = null;
          setPull(null);
          setTorn(ticketReady(dx, threshold));
        }}
        onLostPointerCapture={cancel} onPointerCancel={cancel} onBlur={cancel}
        onKeyDown={(e) => {
          if (e.key === "Escape") cancel();
          if (e.repeat || drag.current) {
            if (e.key === "Enter" || e.key === " ") e.preventDefault();
          }
        }}
        onClick={(e) => {
          if (!drag.current && (!e.detail || !suppressClick.current)) setTorn((value) => !value);
        }}>
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-r-xl text-[#281309]"
          style={{ background: ready || torn ? "#ffbc67" : "#ff875f",
            clipPath: `polygon(100% 0, 100% 100%, ${stubEdge})` }}>
          <span aria-hidden className="h-1/2 w-1/2" style={{
            background: "repeating-linear-gradient(to bottom,currentColor 0 2px,transparent 2px 4px,currentColor 4px 5px,transparent 5px 8px,currentColor 8px 12px,transparent 12px 13px)",
          }} />
          <span className="whitespace-nowrap text-[11px] font-bold">{action} {!torn && !ready && "→"}</span>
        </span>
      </button>
    </div>
  );
}
