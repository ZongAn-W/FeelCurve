"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

const width = 560;
const height = 336;
const band = 100;

function lensWeight(y: number) {
  const depth = Math.max(0, 1 - Math.min(y, height - 1 - y) / band);
  return depth * depth * (3 - 2 * depth);
}

export function edgeShift(y: number, dispersion: number) {
  return Math.round(dispersion * lensWeight(y));
}

function drawPosters(ctx: CanvasRenderingContext2D) {
  // Draw the three panels once. Scroll events only sample the visible rows.
  function path(d: string, color: string) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(d));
  }
  function dot(x: number, y: number, r: number, color: string) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.fillStyle = "#a1dae9";
  ctx.fillRect(0, 0, width, height);
  dot(367, 153, 110, "#fff3cc");
  path("M0 225L147 201L250 219L360 194L434 199L560 164V336H0Z", "#4596b1");
  path("M0 248Q132 207 255 252T560 221V336H0Z", "#145887");
  path("M0 295Q151 271 288 307T560 269V336H0Z", "#133b66");
  for (let i = 0; i < 28; i++) {
    const x = i * 157 % width;
    const y = 248 + i * 29 % 86;
    path(`M${x} ${y}l22 -2 14 3 -24 2Z`, i % 3 ? "#8fd8e6" : "#ffe4ac");
  }
  for (let x = 18; x < width; x += 24) {
    const t = (x - 110) / 288;
    const y = x < 110 ? 16 + (110 - x) * 35 / 150
      : x > 398 ? 16 + (x - 398) * 54 / 214
      : 16 + 432 * t * (1 - t);
    ctx.fillStyle = "#ed4f30";
    ctx.fillRect(x, y, 4, 205 - y);
  }
  ctx.fillStyle = "#d8422a";
  ctx.fillRect(0, 202, width, 16);
  path("M0 221H560V239H0Z M103 0H137V297H103Z M389 0H423V290H389Z", "#952737");
  path("M95 0H127V294H95Z M381 0H413V289H381Z", "#f4522e");
  path("M89 66H132V79H89ZM376 66H418V79H376ZM88 175H133V187H88ZM374 175H420V187H374Z", "#942735");
  ctx.strokeStyle = "#ef4b2c";
  ctx.lineWidth = 9;
  ctx.stroke(new Path2D("M-40 51L110 16Q254 232 398 16L612 70"));
  ctx.save();
  ctx.translate(0, height);
  ctx.fillStyle = "#f5ac62";
  ctx.fillRect(0, 0, width, height);
  dot(149, 118, 85, "#fff2c6");
  path("M0 174Q90 106 256 210Q455 103 560 137V336H0Z", "#dc603c");
  path("M0 199Q104 128 296 217L560 247V336H0Z", "#953452");
  path("M0 264Q235 276 389 198T560 173V336H0Z", "#522b58");
  for (let i = 0; i < 9; i++) {
    ctx.strokeStyle = i % 2 ? "#f49970" : "#ac5071";
    ctx.lineWidth = 3;
    ctx.stroke(new Path2D(`M-10 ${277 + i * 11}Q235 ${289 + i * 11} 389 ${211 + i * 11}T560 ${186 + i * 11}`));
  }
  for (const [x, y, scale] of [[355, 91, 1.08], [236, 160, .48], [467, 122, .3]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    path("M-16 48L-10 70H10L16 48H12L7 65H-7L-12 48Z M-10 68H10V80H-10Z", "#51284e");
    for (const [size, fill] of [[1, "#74294e"], [.75, "#ffefbd"], [.46, "#de412f"], [.18, "#ffba5a"]] as const) {
      ctx.save();
      ctx.scale(size, 1);
      path("M-15 55C-135 -91 135 -91 15 55Z", fill);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
  ctx.save();
  ctx.translate(0, 2 * height);
  ctx.fillStyle = "#4a4d99";
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 50; i++) dot(i * 181 % width, i * i * 13 % 230, i % 3 + .5, "#ffe4a7");
  dot(381, 125, 82, "#ffcf96");
  dot(353, 102, 76, "#4a4d99");
  for (let i = 0; i < 11; i++) {
    const y = 98 + (i * 61) % 127;
    ctx.fillStyle = i % 2 ? "#242653" : "#332f70";
    ctx.fillRect(i * 53, y, 56, height - y);
    for (let j = 0; j < 10; j++) {
      ctx.fillStyle = j % 3 === 0 ? "#ffd777" : "#777ac8";
      ctx.fillRect(i * 53 + 7 + j % 2 * 22, y + 13 + Math.floor(j / 2) * 18, 12, 7);
    }
  }
  path("M0 320L560 277V336H0Z", "#151737");
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = "#ffcf96";
    ctx.fillRect(i * 55, 321 - i * 4, 30, 4);
  }
  ctx.restore();
}

export function ScrollRefraction({ zh, dispersion, distance }: {
  zh: boolean;
  dispersion: number;
  distance: number;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef(0);
  const reduced = useReducedMotion();
  const [comparison, setComparison] = useState<boolean | null>(null);
  const enabled = comparison ?? !reduced;

  useLayoutEffect(() => {
    const el = viewport.current!;
    const ctx = canvas.current!.getContext("2d")!;
    const strip = document.createElement("canvas");
    strip.width = width;
    strip.height = height * 3;
    const art = strip.getContext("2d")!;
    drawPosters(art);
    const pixels = art.getImageData(0, 0, width, height * 3).data;
    const image = ctx.createImageData(width, height);
    let frame = 0;
    const render = () => {
      frame = 0;
      progress.current = Math.max(0, Math.min(1, el.scrollTop / distance));
      const top = Math.round(progress.current * height * 2);
      ctx.drawImage(strip, 0, top, width, height, 0, 0, width, height);
      if (!enabled) return;
      for (let row = 0; row < band; row++) {
        const weight = lensWeight(row);
        const shift = edgeShift(row, dispersion);
        const bend = Math.round(weight * 52);
        const vertical = Math.round(shift * .55);
        const scale = 1 - weight * .24;
        for (const y of [row, height - 1 - row]) {
          const sign = y < band ? 1 : -1;
          const source = (top + y + sign * bend) * width;
          const delta = shift + sign * vertical * width;
          for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            // Curve a straight line toward the outside of the lens before separating colors.
            const sample = source + Math.round((x - width / 2) * scale + width / 2);
            image.data[i] = pixels[(sample - delta) * 4];
            image.data[i + 1] = pixels[sample * 4 + 1];
            image.data[i + 2] = pixels[(sample + delta) * 4 + 2];
            image.data[i + 3] = 255;
          }
        }
      }
      ctx.putImageData(image, 0, 0, 0, 0, width, band);
      ctx.putImageData(image, 0, 0, 0, height - band, width, band);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
    el.scrollTop = progress.current * distance;
    render();
    el.addEventListener("scroll", schedule);
    return () => {
      el.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [dispersion, distance, enabled]);

  return (
    <div className="w-full text-ink">
      <div ref={viewport} role="region" tabIndex={0}
        aria-label={zh ? "滚动浏览大桥、热气球和月夜" : "Scroll through the bridge, balloons, and moonlit city"}
        className="relative overflow-y-auto rounded-xl shadow-md outline-offset-2 [scrollbar-width:none] focus-visible:outline-2"
        style={{ aspectRatio: "5/3" }}>
        <canvas ref={canvas} aria-hidden className="sticky top-0 block w-full" width={width} height={height} />
        <div aria-hidden style={{ height: distance }} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs">
        <span className="text-muted">{zh ? "上下滚动，看两端" : "Scroll and watch the edges"} ↕</span>
        <button type="button" onClick={() => setComparison(!enabled)}
          className="min-h-8 shrink-0 cursor-pointer rounded-full border border-line bg-surface px-3 font-medium outline-offset-2 focus-visible:outline-2">
          {enabled ? (zh ? "查看原图" : "Show original") : (zh ? "开启折射" : "Show refraction")}
        </button>
      </div>
    </div>
  );
}
