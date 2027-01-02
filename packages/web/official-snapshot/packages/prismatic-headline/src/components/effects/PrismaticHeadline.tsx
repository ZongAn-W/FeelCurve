"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Drop = { x: number; y: number; born: number };

export function PrismaticHeadline({ zh, radius, duration, dark }: {
  zh: boolean;
  radius: number;
  duration: number;
  dark: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<(x: number, y: number) => void>(() => {});
  const clear = useRef(() => {});
  const reduced = useReducedMotion();
  const word = zh ? "流光" : "Flow";

  useEffect(() => {
    const node = canvas.current!;
    const ctx = node.getContext("2d")!;
    const layer = document.createElement("canvas");
    const ink = layer.getContext("2d")!;
    const w = 420, h = 184;
    layer.width = node.width;
    layer.height = node.height;
    const drops: Drop[] = [];
    let frame = 0;
    let sweep: number | null = null;
    let alive = true;
    let still = false;

    function draw(now: number) {
      frame = 0;
      if (sweep !== null) {
        const t = Math.max(0, Math.min(1, (now - sweep) / 420));
        drops.push({ x: 30 + 360 * t, y: 92 + 30 * Math.sin(t * Math.PI * 2), born: now });
        if (t === 1) sweep = null;
      }
      while (drops.length && now - drops[0].born >= duration) drops.shift();
      const active = drops.length > 0;
      node.dataset.active = String(active || still);
      const phase = active && !reduced ? now / 300 : 0;
      for (const context of [ctx, ink]) {
        context.setTransform(2, 0, 0, 2, 0, 0);
        context.clearRect(0, 0, w, h);
        context.font = zh ? "900 158px 'Microsoft YaHei', sans-serif" : "900 172px Arial, sans-serif";
        context.textAlign = "center";
        context.lineJoin = "round";
        context.lineWidth = zh ? 2 : 3;
      }
      const metrics = ctx.measureText(word);
      const baseline = (h + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
      ctx.strokeStyle = dark ? "#c5c5f2" : "#43376d";
      ctx.strokeText(word, w / 2, baseline, 390);

      // Keep the flowing bands on a separate layer so the outline stays sharp.
      const spectrum = ink.createLinearGradient(12, 0, w - 12, h);
      ["#ff7546", "#ff427c", "#9650ff", "#325cff", "#06bbb4"].forEach((color, i) =>
        spectrum.addColorStop(i / 4, color));
      ink.fillStyle = spectrum;
      ink.fillRect(0, 0, w, h);
      for (let i = 0; i < 20; i++) {
        const y = i * 15 - 65;
        const wave = Math.sin(i * .39 + phase) * 70;
        ink.beginPath();
        ink.moveTo(-2, y);
        ink.bezierCurveTo(115, y + 115 + wave, 117, y - 112, 214, y + wave * .6);
        ink.bezierCurveTo(295, y + 83 - wave, 302, y - 83, 425, y - wave);
        ink.lineWidth = i % 4 === 0 ? 13 : 4;
        ink.strokeStyle = ["#ffdda677", "#fff4e2ae", "#4a17ae77", "#2129ca77"][i % 4];
        ink.stroke();
      }
      ink.globalCompositeOperation = "destination-in";
      ink.fillText(word, w / 2, baseline, 390);
      ink.globalCompositeOperation = "source-over";

      // The quiet swatch gives the outline a visible sample before interaction.
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = dark ? "#28253b" : "#f5f0ff";
      ctx.fillText(word, w / 2, baseline, 390);
      ctx.restore();
      const mask = ctx.createRadialGradient(182, 154, 10, 182, 154, 104);
      mask.addColorStop(0, "#000");
      mask.addColorStop(1, "#0000");
      // Combine overlapping drops before clipping the entire field to the glyphs.
      const field = fieldContext;
      field.clearRect(0, 0, w, h);
      field.fillStyle = mask;
      field.fillRect(0, 0, w, h);
      if (still) {
        field.fillStyle = "#000";
        field.fillRect(0, 0, w, h);
      }
      const scale = w / Math.max(1, node.clientWidth);
      for (const drop of drops) {
        const age = Math.max(0, (now - drop.born) / duration);
        const r = radius * scale * (1 - age * .45);
        const y = drop.y - (reduced ? 0 : 28 * age);
        const spot = field.createRadialGradient(drop.x, y, r * .24, drop.x, y, r);
        spot.addColorStop(0, `rgba(0,0,0,${(1 - age) ** 2})`);
        spot.addColorStop(1, "#0000");
        field.fillStyle = spot;
        field.fillRect(drop.x - r, y - r, 2 * r, 2 * r);
      }
      ink.globalCompositeOperation = "destination-in";
      ink.drawImage(field.canvas, 0, 0, w, h);
      ink.globalCompositeOperation = "source-over";
      ctx.drawImage(layer, 0, 0, w, h);
      if (active) frame = requestAnimationFrame(draw);
    }

    const fieldContext = document.createElement("canvas").getContext("2d")!;
    fieldContext.canvas.width = w;
    fieldContext.canvas.height = h;
    function reset() {
      cancelAnimationFrame(frame);
      drops.length = 0;
      sweep = null;
      still = false;
      draw(performance.now());
    }
    clear.current = reset;
    paint.current = (x, y) => {
      if (reduced) {
        if (!still) {
          still = true;
          draw(performance.now());
        }
        return;
      }
      if (x < 0) sweep = performance.now();
      else {
        drops.push({ x, y, born: performance.now() });
        if (drops.length > 32) drops.shift();
      }
      if (!frame) frame = requestAnimationFrame(draw);
    };
    reset();
    document.fonts.ready.then(() => { if (alive && !frame) reset(); });
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) reset(); });
    observer.observe(node);
    return () => {
      alive = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [word, zh, reduced, dark, duration, radius]);

  function follow(e: PointerEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    paint.current(Math.max(0, (e.clientX - rect.left) * 420 / rect.width), (e.clientY - rect.top) * 184 / rect.height);
  }

  return (
    <button type="button" className="block w-full cursor-crosshair touch-pan-y rounded-xl outline-offset-4 focus-visible:outline-2"
      aria-label={zh ? "为“流光”上色" : "Color the word Flow"}
      onPointerLeave={e => { if (reduced && e.pointerType === "mouse") clear.current(); }}
      onPointerDown={follow} onPointerMove={follow} onPointerCancel={() => clear.current()}
      onBlur={() => clear.current()}
      onKeyDown={e => { if (e.key === "Escape") clear.current(); }}
      onClick={e => { if (!e.detail) paint.current(-1, 0); }}>
      <canvas aria-hidden ref={canvas} className="block w-full" width="840" height="368" />
    </button>
  );
}
