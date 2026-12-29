"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Props = { zh: boolean; count: number; size: number; life: number };
type Dot = { x: number; y: number; born: number };

export function CursorTrail({ zh, count, size, life }: Props) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const dots = useRef<Dot[]>([]);
  const frame = useRef(0);
  const running = useRef(false);
  const W = 320;
  const H = 180;
  useEffect(() => {
    dots.current = [];
    return () => cancelAnimationFrame(frame.current);
  }, []);
  const loop = (now: number) => {
    const context = canvas.current?.getContext("2d");
    const alive = dots.current.filter((dot) => now - dot.born < life);
    dots.current = alive;
    running.current = alive.length > 0;
    if (context) {
      context.clearRect(0, 0, W, H);
      for (const [i, dot] of alive.entries()) {
        const t = Math.max(0, 1 - (now - dot.born) / life);
        context.fillStyle = `hsl(${185 + (1 - t) * 130} 100% 74% / ${t})`;
        context.shadowBlur = 7;
        context.shadowColor = context.fillStyle;
        const prev = alive[i - 1];
        if (prev && Math.hypot(dot.x - prev.x, dot.y - prev.y) < 46) {
          context.beginPath();
          context.lineWidth = Math.max(.5, size * t * .45);
          context.strokeStyle = context.fillStyle;
          context.moveTo(prev.x, prev.y);
          context.lineTo(dot.x, dot.y);
          context.stroke();
        }
        context.beginPath();
        context.arc(dot.x, dot.y, (size / 2) * t, 0, Math.PI * 2);
        context.fill();
      }
    }
    if (running.current) frame.current = requestAnimationFrame(loop);
    else setDrawing(false);
  };
  const add = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    dots.current = [
      ...dots.current,
      {
        x: ((event.clientX - rect.left) / rect.width) * W,
        y: ((event.clientY - rect.top) / rect.height) * H,
        born: performance.now(),
      },
    ].slice(-count);
    if (!running.current) {
      running.current = true;
      setDrawing(true);
      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(loop);
    }
  };
  return (
    <div aria-hidden className="relative w-full overflow-hidden rounded-2xl bg-[#101b36]" style={{ height: H }}>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-center transition-opacity" style={{ opacity: drawing ? .10 : 1 }}>
        <svg aria-hidden width="126" height="66" viewBox="0 0 126 66">
          {Array.from({length: 18}, (_,i) => (
            <circle key={i} cx={6 + 5*i} cy={36 + Math.sin(i*.34)*16} r={1+i*.18} fill={`hsl(${312-i*7} 100% 75%)`}/>
          ))}
          <path fill="white" d="M95 18l7 32 7-10 10 11 5-5-10-11 11-5Z"/>
        </svg>
        <span className="text-xs text-white/80">{zh ? "划动指针" : "Move your pointer"}</span>
      </div>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        aria-hidden
        className="relative block h-full w-full cursor-crosshair"
        onPointerMove={add}
        onPointerDown={add}
      />
    </div>
  );
}
