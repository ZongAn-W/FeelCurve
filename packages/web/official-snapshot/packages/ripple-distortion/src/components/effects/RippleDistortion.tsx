"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Props = { zh: boolean; ripples: number; amplitude: number; decay: number };
type Ripple = { x: number; y: number; born: number };

export function RippleDistortion({ zh, ripples, amplitude, decay }: Props) {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const active = useRef<Ripple[]>([]);
  const frame = useRef(0);
  const renderFrame = useRef<FrameRequestCallback>(() => {});
  const W = 320;
  const H = 200;
  useEffect(() => {
    active.current = [];
    cancelAnimationFrame(frame.current);
    const base = document.createElement("canvas");
    base.width = W;
    base.height = H;
    const paint = base.getContext("2d");
    const target = canvas.current?.getContext("2d");
    if (!paint || !target) return;
    const gradient = paint.createLinearGradient(0, 0, 0, H);
    gradient.addColorStop(0, "#311858");
    gradient.addColorStop(.56, "#fb91ac");
    gradient.addColorStop(1, "#4b207e");
    paint.fillStyle = gradient;
    paint.fillRect(0, 0, W, H);
    paint.fillStyle = "#fff2bf";
    paint.beginPath();
    paint.arc(192, 90, 45, 0, 2 * Math.PI);
    paint.fill();
    for (let y = 97; y < H; y++) {
      const width = 44 - (y - 97) * .27 + 12 * Math.sin(y * 2);
      paint.fillStyle = y % 5 < 3 ? "#fff2bfbb" : "#bb5bc3";
      paint.fillRect(192 - width, y, width * 2, 1);
    }
    for (let layer = 0; layer < 3; layer++) {
      paint.fillStyle = ["#873d9a", "#512378", "#241747"][layer];
      for (let x = 0; x < W; x++) {
        const center = Math.abs(x - 192);
        const y = 114 + layer * 29 - center * .33 + Math.sin(x * .05 + layer) * 10 + Math.sin(x * .12) * 3;
        const shore = 45 + layer * 19;
        if (center > shore) paint.fillRect(x, y, 1, Math.max(0, 112 + layer * 26 + (center - shore) * .15 - y));
      }
    }
    const source = paint.getImageData(0, 0, W, H).data;
    const output = target.createImageData(W, H);
    const src = new Uint32Array(source.buffer);
    const dest = new Uint32Array(output.data.buffer);
    const render = (now: number) => {
      const current = active.current.filter((item) => (now - item.born) / 1000 < 1.1);
      active.current = current;
      dest.set(src);
      for (const item of current) {
        const age = (now - item.born) / 1000;
        const radius = age * 235;
        const power = amplitude * Math.exp(-age * decay * 2.2) * Math.min(1, (1.1 - age) * 5);
        const reach = radius + 32;
        for (let y = Math.max(0, Math.floor(item.y - reach)); y < Math.min(H, item.y + reach); y++) {
          for (let x = Math.max(0, Math.floor(item.x - reach)); x < Math.min(W, item.x + reach); x++) {
            const dx = x - item.x;
            const dy = y - item.y;
            const dist = Math.sqrt(dx ** 2 + dy ** 2);
            const d = dist - radius;
            if (Math.abs(d) > 32) continue;
            const shift = Math.sin(d / 5) * power * Math.exp(-d * d / 240) / Math.max(1, dist);
            const sx = Math.max(0, Math.min(W - 1, Math.round(x + dx * shift)));
            const sy = Math.max(0, Math.min(H - 1, Math.round(y + dy * shift)));
            dest[y * W + x] = src[sy * W + sx];
          }
        }
      }
      target.putImageData(output, 0, 0);
      for (const item of current) {
        const age = Math.max(0, (now - item.born) / 1000);
        target.strokeStyle = `rgba(255,255,255,${(1 - age / 1.1) * .55})`;
        target.beginPath();
        target.arc(item.x, item.y, age * 235, 0, Math.PI * 2);
        target.stroke();
      }
      if (current.length > 0) frame.current = requestAnimationFrame(render);
    };
    renderFrame.current = render;
    render(performance.now());
    return () => cancelAnimationFrame(frame.current);
  }, [amplitude, decay, reduced, ripples]);
  return (
    <canvas
      ref={canvas}
      width={W}
      height={H}
      role="img"
      aria-label={zh ? "紫色渐变封面，点按会向外荡开水波" : "Purple gradient artwork that ripples outward on tap"}
      className="block h-[200px] w-full cursor-crosshair bg-[linear-gradient(#311858,#fb91ac,#4b207e)] rounded-2xl border border-line"
      onPointerDown={(event) => {
        if (reduced) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const next = {
          x: ((event.clientX - rect.left) / rect.width) * W,
          y: ((event.clientY - rect.top) / rect.height) * H,
          born: performance.now(),
        };
        active.current = [...active.current, next].slice(-ripples);
        cancelAnimationFrame(frame.current);
        frame.current = requestAnimationFrame(renderFrame.current);
      }}
    />
  );
}
