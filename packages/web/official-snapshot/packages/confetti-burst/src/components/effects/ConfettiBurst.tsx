"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { buttonBase, focusRing, useInView, useRaf } from "./motion-kit";

type Props = { zh: boolean; count: number; spread: number; life: number };
type Piece = {
  x: number; y: number; vx: number; vy: number; rot: number; vr: number; born: number; color: string;
};
const COLORS = ["#818cf8", "#f472b6", "#fbbf24", "#34d399", "#38bdf8"];
const W = 320;
const H = 180;

export function ConfettiBurst({ zh, count, spread, life }: Props) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const pieces = useRef<Piece[]>([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  const { ref: stageRef, inView } = useInView<HTMLDivElement>(undefined, { threshold: 0.1 });
  useRaf(running && inView && !reduced, (_delta, now) => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    const dt = Math.min(0.032, _delta / 1000);
    const alive = pieces.current.filter((piece) => now - piece.born < life);
    pieces.current = alive;
    context.clearRect(0, 0, W, H);
    for (const piece of alive) {
      if (now < piece.born) continue;
      const t = (now - piece.born) / life;
      piece.vy += 420 * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.rot += piece.vr * dt;
      context.save();
      context.globalAlpha = Math.max(0, 1 - t * t);
      context.translate(piece.x, piece.y);
      context.rotate(piece.rot);
      context.fillStyle = piece.color;
      context.fillRect(-3, -5, 6, 10);
      context.restore();
    }
    if (alive.length === 0) setRunning(false);
  });
  const fire = () => {
    if (reduced) {
      setStatus(zh ? "已触发庆祝" : "Celebration triggered");
      return;
    }
    const now = performance.now();
    const batch = Array.from({ length: count }, (_, index) => ({
      x: W / 2 + (Math.random() - 0.5) * 8,
      y: H - 26,
      vx: (Math.random() * 2 - 1) * spread * 2.2,
      vy: -(215 + Math.random() * spread * 1.3),
      rot: Math.random() * Math.PI,
      vr: (Math.random() * 2 - 1) * 9,
      born: now + index * 6,
      color: COLORS[index % COLORS.length],
    }));
    pieces.current = [...pieces.current, ...batch].slice(-count);
    setStatus(zh ? `已发射 ${count} 片彩纸` : `Launched ${count} pieces`);
    setRunning(true);
  };
  return (
    <div ref={stageRef} className="relative flex w-full items-end justify-center pb-6" style={{ height: H }}>
      <button type="button" className={`${buttonBase} gap-2 motion-safe:active:scale-95 ${focusRing}`}
        style={{ background: "#ffd469", padding: "12px 24px", color: "#472610", fontWeight: 600, boxShadow: "0 4px 0 #c68027" }}
        onClick={fire}>
        <svg aria-hidden width="26" height="26" viewBox="0 0 26 26" fill="none" strokeWidth="2.3" strokeLinecap="round">
          <path d="M2 24 7 8l11 11Z" fill="#fc7952" stroke="#552744"/>
          <path d="M11 6q4-2 2-5M15 11q7-8 9-6M19 14l5 1" stroke="#6920ae"/>
        </svg>
        {zh ? "点按庆祝" : "Celebrate"}
      </button>
      <canvas ref={canvas} width={W} height={H} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
      <span role="status" aria-live="polite" className="absolute top-3 text-xs text-muted">{status}</span>
    </div>
  );
}
