"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function ticketReady(dx: number, threshold: number) {
  return dx >= threshold;
}

// Both edges use the same teeth, so the cut closes without a gap.
const teeth = Array.from({ length: 41 }, (_, i) => i);
const ticketEdge = teeth.map((i) => `${i % 2 ? "100%" : "calc(100% - 4px)"} ${i * 2.5}%`).join(",");
const stubEdge = teeth.map((i) => `${i % 2 ? 4 : 0}px ${100 - i * 2.5}%`).join(",");

export function TearOffTicket({
  zh,
  threshold,
  duration,
  compact,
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
  const ready = ticketReady(pull ?? 0, threshold);
  const dx = Math.max(0, pull ?? 0);
  const p = torn ? 1 : Math.min(1, dx / threshold);
  const ms = reduced ? 0 : duration;
  const transition =
    pull !== null ? "none" : "transform " + ms + "ms cubic-bezier(.22,.74,.23,1), opacity " + ms + "ms";
  // The hinge opens first. Once the paper gives way, the stub follows the finger.
  const shift = Math.min(dx, threshold) * p * 0.6 + Math.min(22, Math.max(0, dx - threshold) * 0.7);
  const paper = "var(--demo-panel,#292849)";
  const grain = "repeating-linear-gradient(108deg,#fff1 0 .5px,transparent .5px 3px)";
  const action = ready ? (zh ? "松手撕下" : "Release") : zh ? "向右拉" : "Pull";
  function cancel() {
    if (!drag.current) return;
    drag.current = null;
    suppressClick.current = true;
    setPull(null);
  }

  return (
    <div
      className="relative flex w-full select-none text-ink"
      style={{
        height: compact ? 130 : 180,
        filter: "drop-shadow(0 9px 12px #10082c29)",
      }}
    >
      <div
        className="relative flex min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-l-xl p-4"
        style={{
          marginRight: -4,
          containerType: "inline-size",
          background: grain + "," + paper,
          clipPath: "polygon(0 0," + ticketEdge + ",0 100%)",
          transform: reduced
            ? "none"
            : torn
              ? "translateX(17%) rotate(-4deg)"
              : "translateX(" + -7 * p + "px) rotate(" + -2 * p + "deg)",
          transition,
        }}
      >
        <svg
          aria-hidden
          viewBox="0 0 140 140"
          className="absolute -bottom-5 -right-4 h-[89%]"
          style={{ width: "58%" }}
          fill="none"
        >
          {Array.from({ length: 28 }, (_, i) => (
            <ellipse
              key={i}
              cx="70"
              cy="70"
              rx="64"
              ry="25"
              transform={"rotate(" + (i * 180) / 28 + " 70 70)"}
              stroke={i % 2 ? "#fc804c" : "#9177ff"}
              strokeWidth="1.1"
            />
          ))}
        </svg>
        <span className="relative font-mono text-[10px] font-bold tracking-[.15em]">
          19:30 · No. 201
        </span>
        <strong
          className="relative leading-tight"
          style={{ fontSize: "min(10cqw, " + (compact ? 20 : 29) + "px)", letterSpacing: "-.04em" }}
        >
          {zh ? "夜场通票" : "Night pass"}
        </strong>
        <span
          aria-hidden
          className="relative h-[18%] w-[42%]"
          style={{
            background:
              "repeating-linear-gradient(90deg,currentColor 0 1px, transparent 1px 3px,currentColor 3px 6px,transparent 6px 7px,currentColor 7px 9px,transparent 9px 13px)",
          }}
        />
        <span
          role="status"
          className="absolute right-[9%] bottom-[13%] grid aspect-square w-[40%] place-content-center rounded-full border-[4px] border-double text-center font-bold"
          style={{
            background: paper,
            color: "var(--demo-warning,#ffb563)",
            fontSize: compact ? 11 : 14,
            opacity: +torn,
            transform: torn ? "rotate(-14deg) scale(1)" : "rotate(-22deg) scale(1.85)",
            transition: torn
              ? "transform " +
                ms +
                "ms cubic-bezier(.22,1.6,.36,1) " +
                ms * 0.65 +
                "ms,opacity " +
                ms * 0.22 +
                "ms " +
                ms * 0.65 +
                "ms"
              : "none",
          }}
        >
          {torn && (
            <>
              <svg aria-hidden viewBox="0 0 24 16" width="24" className="mx-auto">
                <path d="m4 7 6 6L21 2" stroke="currentColor" strokeWidth="3" fill="none" />
              </svg>
              {zh ? "已检票" : "Admitted"}
            </>
          )}
        </span>
      </div>
      <button
        type="button"
        aria-pressed={torn}
        aria-label={torn ? (zh ? "复原票根" : "Reset ticket") : zh ? "撕取票根" : "Tear off stub"}
        className="group relative w-[26%] touch-pan-y rounded-xl outline-none!"
        style={{ cursor: torn ? "pointer" : "grab" }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || drag.current) return;
          suppressClick.current = false;
          if (torn) return;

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
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        onBlur={cancel}
        onKeyDown={(e) => {
          if (e.key === "Escape") cancel();
          if (e.repeat || drag.current) {
            if (e.key === "Enter" || e.key === " ") e.preventDefault();
          }
        }}
        onClick={(e) => {
          if (!drag.current && (!e.detail || !suppressClick.current)) setTorn((value) => !value);
        }}
      >
        <span
          className="absolute inset-y-0 right-0 rounded-xl group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[var(--accent)]"
          style={{ width: torn ? "360%" : "100%", zIndex: 1 }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-evenly rounded-r-xl text-[#381808]"
          style={{
            background: grain + "," + (ready ? "#ffbd61" : "#ff8855"),
            clipPath: "polygon(100% 0,100% 100%," + stubEdge + ")",
            transformOrigin: "bottom left",
            transition,
            opacity: torn ? 0 : 1,
            transform: reduced
              ? "none"
              : torn
                ? "translate(265%,28%) rotate(42deg)"
                : "translate(" + shift + "px," + p * p * 6 + "px) rotate(" + p * 14 + "deg)",
          }}
        >
          <span className="font-mono text-xs font-bold">201</span>
          <svg viewBox="0 0 40 26" width="44%" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M2 13H36M24 2l12 11-12 11" />
          </svg>
          <span className="whitespace-nowrap text-[11px] font-bold">{action}</span>
        </span>
      </button>
    </div>
  );
}
