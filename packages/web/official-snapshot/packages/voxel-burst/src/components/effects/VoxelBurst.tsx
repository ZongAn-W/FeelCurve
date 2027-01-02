"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Phase = "idle" | "charging" | "burst";
type Point = [number, number, number];

export function charged(elapsed: number, holdMs: number) {
  return elapsed >= holdMs;
}

const cells = Array.from({ length: 125 }, (_, i) => {
  const x = i % 5 - 2, y = Math.floor(i / 5) % 5 - 2, z = Math.floor(i / 25) - 2;
  const length = Math.hypot(x, y, z) || 1;
  const speed = 50 + (i * 31 % 53);
  return {
    x, y, z, i,
    vx: speed * x / length, vy: speed * y / length, vz: speed * z / length,
    hue: (x + y + z + 6) * 6 + 208,
  };
});

function render(ctx: CanvasRenderingContext2D, power: number, time: number) {
  ctx.clearRect(0, 0, 400, 220);
  const expansion = Math.sin(Math.PI * time) ** 2;
  const yaw = Math.PI / 4 + power * .21 + Math.PI / 2 * expansion;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const pitch = .56;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const size = 17.4 - 2.2 * power;
  const project = (x: number, y: number, z: number): Point => {
    const depth = z * c - x * s;
    return [x * c + z * s, y * cp + depth * sp, depth * cp - y * sp];
  };
  const cubes = cells.map(cell => {
    const [x, y, z] = project(
      cell.x * size + cell.vx * expansion,
      cell.y * size + cell.vy * expansion * .66,
      cell.z * size + cell.vz * expansion,
    );
    // Compress the vertical spread as the cloud expands, leaving room for corner vertices.
    return { ...cell, x: 200 + x, y: 110 + y * (1 - .28 * expansion), z };
  }).sort((a, b) => a.z - b.z);

  // Draw only the three camera-facing sides of each cube, farthest cells first.
  const half = size * (.47 - .18 * expansion);
  const corners = Array.from({ length: 8 }, (_, i) =>
    project(i & 1 ? half : -half, i & 2 ? half : -half, i & 4 ? half : -half));
  const faces = [
    [0, 2, 6, 4],
    [0, 1, 5, 4],
    c > 0 ? [4, 5, 7, 6] : [0, 1, 3, 2],
  ];
  for (const cube of cubes) {
    const hue = cube.hue + 70 * power + 35 * expansion;
    for (const [side, face] of faces.entries()) {
      ctx.beginPath();
      for (const corner of face) {
        const [dx, dy] = corners[corner];
        ctx.lineTo(cube.x + dx, cube.y + dy);
      }
      ctx.closePath();
      const light = [42, 72, 55][side] + (cube.i % 4) * 1.5 + power * 8;
      ctx.fillStyle = `hsl(${hue} 89% ${light}%)`;
      ctx.fill();
      ctx.strokeStyle = "rgba(224,241,255,.5)";
      ctx.lineWidth = .65;
      ctx.stroke();
    }
  }
  if (power > 0) {
    ctx.beginPath();
    ctx.arc(200, 110, 91, -Math.PI / 2, 2 * Math.PI * power - Math.PI / 2);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#9562ff";
    ctx.stroke();
  }
}

export function VoxelBurst({ zh, holdMs, duration }: {
  zh: boolean;
  holdMs: number;
  duration: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const controls = useRef<{ start: (key: string) => void; release: (key: string) => void; cancel: () => void } | null>(null);

  useEffect(() => {
    const node = canvas.current!;
    const ctx = node.getContext("2d")!;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    let frame = 0;
    let pressed: string | null = null;
    let start = 0;
    let bursting = false;

    function idle() {
      cancelAnimationFrame(frame);
      frame = 0;
      bursting = false;
      setPhase("idle");
      render(ctx, 0, 0);
    }
    function cancel() {
      pressed = null;
      if (!bursting && frame) idle();
    }
    function burst() {
      cancelAnimationFrame(frame);
      bursting = true;
      setPhase("burst");
      const then = performance.now();
      const tick = (now: number) => {
        const t = Math.max(0, (now - then) / duration);
        if (t >= 1) return idle();
        if (!reduced) render(ctx, Math.max(0, 1 - t * 4), t);
        frame = requestAnimationFrame(tick);
      };
      if (reduced) render(ctx, 1, 0);
      frame = requestAnimationFrame(tick);
    }
    function charge(now: number) {
      const elapsed = Math.max(0, now - start);
      if (charged(elapsed, holdMs)) return burst();
      if (!reduced) render(ctx, elapsed / holdMs, 0);
      frame = requestAnimationFrame(charge);
    }
    controls.current = {
      start(key) {
        if (pressed !== null || bursting) return;
        pressed = key;
        start = performance.now();
        setPhase("charging");
        frame = requestAnimationFrame(charge);
      },
      release(key) {
        if (pressed !== key) return;
        pressed = null;
        if (bursting || !frame) return;
        if (charged(performance.now() - start, holdMs)) burst();
        else idle();
      },
      cancel,
    };
    function reset() {
      pressed = null;
      idle();
    }
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) reset(); });
    observer.observe(node);
    window.addEventListener("blur", reset);
    document.addEventListener("visibilitychange", reset);
    reset();
    return () => {
      controls.current = null;
      observer.disconnect();
      window.removeEventListener("blur", reset);
      document.removeEventListener("visibilitychange", reset);
      cancelAnimationFrame(frame);
    };
  }, [holdMs, duration, reduced]);

  const labels = zh ? { idle: "按住蓄力", charging: "蓄力中", burst: "已迸发" }
    : { idle: "Hold to charge", charging: "Charging", burst: "Burst" };
  return (
    <button type="button" data-phase={phase} aria-label={labels.idle}
      className="block w-full touch-pan-y cursor-pointer select-none rounded-2xl text-ink outline-offset-2 focus-visible:outline-2"
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        controls.current?.start(String(e.pointerId));
      }}
      onPointerUp={e => controls.current?.release(String(e.pointerId))}
      onPointerCancel={() => controls.current?.cancel()}
      onLostPointerCapture={() => controls.current?.cancel()}
      onBlur={() => controls.current?.cancel()}
      onContextMenu={e => e.preventDefault()}
      onKeyDown={e => {
        if (e.key === "Escape") controls.current?.cancel();
        if (e.key !== " " && e.key !== "Enter") return;
        e.preventDefault();
        if (!e.repeat) controls.current?.start(e.key);
      }}
      onKeyUp={e => controls.current?.release(e.key)}>
      <canvas ref={canvas} width={800} height={440} aria-hidden className="block w-full" />
      <span role="status" className="block text-xs font-semibold">{labels[phase]}</span>
    </button>
  );
}
