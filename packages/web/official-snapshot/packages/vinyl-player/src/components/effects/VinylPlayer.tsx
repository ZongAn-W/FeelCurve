"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useInView, useRaf } from "./motion-kit";

export function VinylPlayer({ zh, angle, period }: { zh: boolean; angle: number; period: number }) {
  const { ref, inView } = useInView<HTMLButtonElement>();
  const reduced = useReducedMotion();
  const [running, setRunning] = useState(false);
  const [braking, brake] = useState(false);
  const [held, hold] = useState(false);
  const [{ turns, elapsed }, rotate] = useState({ turns: 0, elapsed: 0 });
  const motor = useRef(0);
  const grab = useRef<{
    id: number;
    start: number;
    elapsed: number;
    last: number;
    distance: number;
    x: number;
    y: number;
  } | null>(null);
  const moved = useRef(false);
  useRaf(inView && !reduced && !held && (running || braking), (dt) => {
    motor.current = Math.max(0, Math.min(1, motor.current + (running ? dt : -dt) / 500));
    const step = (motor.current * dt) / period;
    if (step) rotate((value) => ({ turns: value.turns + step, elapsed: value.elapsed + step * period }));
    else if (!running) brake(false);
  });
  function seek(start: number, time: number, delta: number) {
    const change = Math.max(-time / period, delta);
    return { turns: start + change, elapsed: Math.max(0, time + change * period) };
  }
  function toggle() {
    if (held) return;
    if (reduced) motor.current = 0;
    brake(running && !reduced);
    setRunning(!running);
  }
  function cancel() {
    if (!grab.current) return;
    rotate({ turns: grab.current.start, elapsed: grab.current.elapsed });
    grab.current = null;
    hold(false);
    moved.current = true;
  }
  const seconds = Math.floor(elapsed / 1000);
  const clock = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  const bearing =
    "radial-gradient(circle at 35% 35%,#fff,#b5b7bd 32%,#707177 61%,#34373e 68%,#b3b5bd 72%,#686674)";
  return (
    <button
      type="button"
      ref={ref}
      aria-label={zh ? "黑胶唱片播放器" : "Vinyl player"}
      aria-pressed={running}
      className="relative aspect-[320/218] w-full cursor-pointer rounded-[22px] select-none focus-visible:outline-2"
      style={{
        background: "linear-gradient(145deg,var(--demo-panel,#414149),var(--demo-inset,#1c1b22) 71%)",
        boxShadow: "inset 0 1px 2px #fff5,0 3px 0 #71707b66,0 15px 28px #07071930",
      }}
      onClick={(e) => {
        if (!e.detail || !moved.current) toggle();
        moved.current = false;
      }}
      onPointerDown={() => {
        if (!grab.current) moved.current = false;
      }}
      onBlur={cancel}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancel();
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          if (!held) rotate(seek(turns, elapsed, e.key === "ArrowRight" ? 0.25 : -0.25));
        }
        if (e.repeat && e.key === "Enter") e.preventDefault();
      }}
    >
      <span
        className="absolute top-[5%] left-[3%] grid aspect-square w-[61%] touch-none cursor-grab place-items-center rounded-full active:cursor-grabbing"
        style={{
          background:
            "repeating-radial-gradient(circle,#161419aa 0 1px,#fff1 1px 1.6px,transparent 2px 3px),conic-gradient(from 40deg,#09090b,#54545e 19%,#101013 32%,#09090b 48%,#474750 69%,#101013 82%,#09090b)",
          boxShadow: "0 4px 10px #03020991,inset 0 0 0 3px #080808,inset 0 0 0 4px #ffffff2e",
        }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button || grab.current) return;
          moved.current = false;
          const r = e.currentTarget.getBoundingClientRect(),
            x = r.left + r.width / 2,
            y = r.top + r.height / 2;
          if (Math.hypot(e.clientX - x, e.clientY - y) < r.width * 0.09) return;
          ref.current?.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = {
            id: e.pointerId,
            start: turns,
            elapsed,
            last: Math.atan2(e.clientY - y, e.clientX - x),
            distance: 0,
            x,
            y,
          };
          hold(true);
        }}
        onPointerMove={(e) => {
          const g = grab.current;
          if (!g || g.id !== e.pointerId) return;
          const a = Math.atan2(e.clientY - g.y, e.clientX - g.x);
          const d = a - g.last;
          g.distance += Math.atan2(Math.sin(d), Math.cos(d)) / (2 * Math.PI);
          g.last = a;
          if (Math.abs(g.distance) > 0.012) moved.current = true;
          if (moved.current) rotate(seek(g.start, g.elapsed, g.distance));
        }}
        onPointerUp={(e) => {
          if (grab.current?.id === e.pointerId) {
            grab.current = null;
            hold(false);
          }
        }}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[7%] grid place-items-center rounded-full border border-white/15"
          style={{ transform: "rotate(" + turns * 360 + "deg)" }}
        >
          <span className="absolute top-0 h-[2%] w-[2%] rounded-full bg-white/80" />
          <span
            className="relative grid aspect-square w-[44%] place-items-center overflow-hidden rounded-full border-[3px] border-black/70"
            style={{
              background:
                "radial-gradient(circle at 67% 33%,#fff4b9 0 11%,transparent 12%),linear-gradient(155deg,transparent 54%,#8b3448 54.5% 69%,#452839 70%),linear-gradient(25deg,#ba493f 42%,transparent 43%),linear-gradient(#e7704e,#ffdd8f)",
            }}
          >
            <span className="size-[12%] rounded-full bg-[#17141b] shadow-[0_1px_0_#fff9]" />
          </span>
        </span>
      </span>
      <svg aria-hidden viewBox="0 0 320 218" className="pointer-events-none absolute inset-0 size-full">
        <circle cx="262" cy="34" r="22" fill="#121215" stroke="#737078" strokeWidth="2" />
        <g
          style={{
            transformOrigin: "262px 34px",
            transform: "rotate(" + (running ? angle : 0) + "deg)",
            transition: reduced ? "none" : "transform 500ms cubic-bezier(.26,.8,.24,1)",
            filter: "drop-shadow(2px 4px 2px #0007)",
          }}
        >
          <path
            d="M262 34l-9 68-32 35"
            stroke="#87878c"
            strokeWidth="8"
            fill="none"
            strokeLinejoin="round"
          />
          <path d="M260 34l-9 68-32 35" stroke="#f7f3eb" strokeWidth="3.5" fill="none" />
          <g transform="translate(225 134) rotate(42)">
            <rect x="-8" y="-11" width="16" height="24" rx="3" fill="#18171a" />
            <rect x="-8" y="5" width="16" height="8" rx="2" fill="#ff8146" />
          </g>
        </g>
      </svg>
      <span
        className="absolute top-[9%] left-[77%] aspect-square w-[10%] rounded-full"
        style={{ background: bearing }}
      />
      <span className="absolute bottom-[9%] right-[6%] flex items-center gap-2">
        <span className="font-mono text-xs font-bold tabular-nums">{clock}</span>
        <span className="grid size-9 place-items-center rounded-full bg-[#ff884c] text-[#291715] shadow-md">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden fill="currentColor">
            <path d={running ? "M4 3h4v12H4zm7 0h4v12h-4z" : "M5 2v14l11-7Z"} />
          </svg>
        </span>
      </span>
    </button>
  );
}
