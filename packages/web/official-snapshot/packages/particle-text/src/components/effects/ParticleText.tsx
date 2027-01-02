"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp } from "./motion-kit";

type Props = { zh: boolean; count: number; gatherMs: number; scatter: number };
type Particle = { tx: number; ty: number; x: number; y: number };

export function ParticleText({ zh, count, gatherMs, scatter }: Props) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const frame = useRef(0);
  const scatterWord = useRef<() => void>(() => {});
  const W = 316;
  const H = 180;
  useEffect(() => {
    const sample = document.createElement("canvas");
    sample.width = W;
    sample.height = H;
    const context = sample.getContext("2d");
    if (!context) return;
    context.fillStyle = "#fff";
    context.font = "800 58px sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("MOTION", W / 2, H / 2);
    const data = context.getImageData(0, 0, W, H).data;
    const targets: { x: number; y: number }[] = [];
    for (let y = 0; y < H; y += 4) {
      for (let x = 0; x < W; x += 4) {
        if (data[(y * W + x) * 4 + 3] > 140) targets.push({ x, y });
      }
    }
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const ink = ctx.createLinearGradient(32, 0, W - 32, 0);
    ink.addColorStop(0, "#58e0ff");
    ink.addColorStop(.5, "#e1c6ff");
    ink.addColorStop(1, "#ff89ad");
    particles.current = Array.from({ length: count }, (_, i) => {
      const { x, y } = targets[Math.floor(i * targets.length / count)];
      return { tx: x, ty: y, x, y };
    });
    const paint = (outline: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = outline * .42;
      ctx.fillStyle = ink;
      ctx.font = context.font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("MOTION", W / 2, H / 2);
      ctx.globalAlpha = 1;
      for (const item of particles.current) {
        ctx.beginPath();
        ctx.arc(item.x, item.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    paint(1);
    scatterWord.current = () => {
      if (reduced) return;
      cancelAnimationFrame(frame.current);
      const start = performance.now();
      const paths = particles.current.map((p, i) => {
        const angle = i * 2.4;
        const distance = scatter * (.45 + .55 * (i % 17) / 16);
        return {
          x: p.x, y: p.y,
          sx: clamp(p.tx + Math.cos(angle) * distance, 4, W - 4),
          sy: clamp(p.ty + Math.sin(angle) * distance, 4, H - 4),
        };
      });
      const draw = (now: number) => {
        const age = Math.max(0, now - start);
        const out = age < 280;
        const t = clamp(out ? age / 280 : (age - 280) / gatherMs, 0, 1);
        const ease = 1 - (1 - t) ** 3;
        particles.current.forEach((p, i) => {
          const { x, y, sx, sy } = paths[i];
          p.x = out ? x + (sx - x) * ease : sx + (p.tx - sx) * ease;
          p.y = out ? y + (sy - y) * ease : sy + (p.ty - sy) * ease;
        });
        paint(out ? 1 - ease : t);
        if (out || t < 1) frame.current = requestAnimationFrame(draw);
      };
      frame.current = requestAnimationFrame(draw);
    };
    return () => cancelAnimationFrame(frame.current);
  }, [count, gatherMs, scatter, reduced]);
  return (
    <div className="relative w-full">
      <span className="sr-only">MOTION</span>
      <canvas
        ref={canvas}
        width={W * 2}
        height={H * 2}
        role="img"
        aria-label={zh ? "粒子聚成的 MOTION 字样，点按散开再聚合" : "Particles form MOTION. Tap to scatter and regroup"}
        className="block h-[180px] w-full cursor-pointer rounded-2xl border border-line bg-[#15142b]"
        onPointerDown={() => scatterWord.current()}
      />
    </div>
  );
}
