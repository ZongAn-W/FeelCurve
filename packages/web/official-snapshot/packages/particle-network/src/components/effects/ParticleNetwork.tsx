"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, useRaf } from "./motion-kit";

type Props = { zh: boolean; count: number; linkDistance: number; speed: number };
type Point = { x: number; y: number; vx: number; vy: number };

export function ParticleNetwork({ zh, count, linkDistance, speed }: Props) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const points = useRef<Point[]>([]);
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const [paused, setPaused] = useState(false);
  const W = 316;
  const H = 200;
  useEffect(() => {
    points.current = Array.from({ length: count }, (_, index) => ({
      x: 12 + (Math.sin(index * 49.6) + 1) * 145,
      y: 12 + (index * 71.43) % 176,
      vx: ((index % 5) - 2) * 0.18 || 0.12,
      vy: (((index * 3) % 5) - 2) * 0.14 || -0.1,
    }));
  }, [count]);
  const draw = () => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    context.setTransform(2, 0, 0, 2, 0, 0);
    const items = points.current;
    const active = !paused && !reduced;
    if (active) {
      for (const item of items) {
        if (pointer.current.inside) {
          const dx = item.x - pointer.current.x;
          const dy = item.y - pointer.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.1 && dist < 54) {
            item.x += (dx / dist) * 0.8;
            item.y += (dy / dist) * 0.8;
          }
        }
        item.x += item.vx * speed;
        item.y += item.vy * speed;
        if (item.x < 0) item.x += W;
        if (item.x > W) item.x -= W;
        if (item.y < 0) item.y += H;
        if (item.y > H) item.y -= H;
      }
    }
    context.clearRect(0, 0, W, H);
    for (let i = 0; i < items.length; i += 1) {
      for (let j = i + 1; j < items.length; j += 1) {
        const a = items[i];
        const b = items[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist <= linkDistance) {
          context.strokeStyle = `rgba(120,227,255,${(1 - dist / linkDistance) * 0.9})`;
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }
    }
    context.shadowBlur = 8;
    context.shadowColor = "#2fc4ff";
    context.fillStyle = "#d4f9ff";
    for (const item of items) {
      context.beginPath();
      context.arc(item.x, item.y, 2.3, 0, Math.PI * 2);
      context.fill();
    }
    context.shadowBlur = 0;
  };
  useRaf(!paused && !reduced, draw);
  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, linkDistance, reduced]);
  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-line bg-[radial-gradient(ellipse_at_top_right,#115172,#09142f_68%)]">
      <canvas
        ref={canvas}
        width={W * 2}
        height={H * 2}
        role="img"
        aria-label={zh ? "粒子在深色背景中漂移并由细线相连" : "Particles drift and connect with thin lines"}
        className="block h-[200px] w-full"
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          pointer.current = {
            x: ((event.clientX - rect.left) / rect.width) * W,
            y: ((event.clientY - rect.top) / rect.height) * H,
            inside: true,
          };
        }}
        onPointerLeave={() => {
          pointer.current.inside = false;
          draw();
        }}
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          pointer.current = {
            x: ((event.clientX - rect.left) / rect.width) * W,
            y: ((event.clientY - rect.top) / rect.height) * H,
            inside: true,
          };
          draw();
        }}
      />
      <button
        type="button"
        style={{ background: "#07182aac", color: "white", padding: "5px 10px", fontSize: 12 }}
        aria-pressed={paused}
        className={`absolute top-2 right-2 rounded-full border border-line bg-surface/80 px-2 py-1 text-[11px] backdrop-blur ${focusRing}`}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? (zh ? "继续" : "Resume") : zh ? "暂停" : "Pause"}
      </button>
    </div>
  );
}
