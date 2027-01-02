"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

const width = 640, height = 360;

function landscape(night: boolean) {
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  const c = layer.getContext("2d")!;
  const sky = c.createLinearGradient(0, 0, 0, 250);
  sky.addColorStop(0, night ? "#1d2156" : "#61bee0");
  sky.addColorStop(1, night ? "#ad6bb3" : "#ffdfaf");
  c.fillStyle = sky;
  c.fillRect(0, 0, width, height);
  const cream = night ? "#dddcff" : "#fff6ce";
  const rock = night ? "#161936" : "#244469";
  const red = night ? "#995488" : "#e44b30";
  function disc(x: number, y: number, r: number, fill: string) {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  }
  function shape(d: string, fill: string) {
    c.fillStyle = fill;
    c.fill(new Path2D(d));
  }
  if (night) {
    for (let i = 1; i < 70; i++) disc(i * 211 % width, i * i * 17 % 208, 1 + i % 3 * .55, cream);
  } else {
    shape("M0 75H197Q183 62 139 62Q99 19 52 65H0Z M361 142H640V104H544Q512 94 469 132Z", "#ffffff97");
  }
  disc(night ? 503 : 212, night ? 74 : 143, night ? 35 : 67, cream);
  shape("M0 215Q64 164 142 203T327 205L510 182L640 148V300H0Z", night ? "#504580" : "#7899b0");
  c.fillStyle = night ? "#263e79" : "#298da5";
  c.fillRect(0, 232, 640, 128);
  for (let i = 0; i < 54; i++) {
    c.fillStyle = i % 3 ? "#ffffff53" : cream;
    c.fillRect(i * 79 % width, 232 + (i * 37 % 128), 15 + i % 7 * 9, 2 + i % 3);
  }
  shape("M0 275L81 257L160 271L236 255L330 242L384 224L476 233L501 250L575 263L597 280L640 287V360H0Z", rock);
  shape("M0 340L136 303L200 312L332 262L451 248L579 286L640 292V360H0Z", night ? "#252453" : "#3e6479");
  shape("M373 233L392 113H438L456 233Z", cream);
  shape("M377 207L382 180H449L453 207Z M387 149L392 113H438L444 149Z", red);
  shape("M415 114H438L456 233H415Z", "#16193638");
  shape("M405 233V213A10 10 0 0 1 425 213V233Z M380 112H450V119H380Z M392 112V79H438V112Z", rock);
  shape("M383 80L415 55L447 80Z", red);
  if (night) shape("M414 90L0 36V178L414 101Z", "#fff3ad62");
  c.fillStyle = night ? "#fff7a9" : "#c4effd";
  c.fillRect(399, 86, 32, 21);
  for (let i = 0; i < 4; i++) {
    c.fillStyle = rock;
    c.fillRect(402 + i * 8, 84, 2, 25);
  }
  return c.getImageData(0, 0, width, height);
}

// Seeded, smoothly interpolated noise keeps every grain in place on reversal.
function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const sample = (u: number, v: number) => {
    const n = Math.sin(u * 127.1 + v * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const blend = (a: number, b: number, t: number) => a + (b - a) * t * t * (3 - 2 * t);
  return blend(
    blend(sample(ix, iy), sample(ix + 1, iy), x - ix),
    blend(sample(ix, iy + 1), sample(ix + 1, iy + 1), x - ix),
    y - iy,
  );
}

export function dissolveThreshold(distance: number, grain: number, roughness: number) {
  return .04 + .92 * (100 * distance + grain * roughness) / (100 + roughness);
}

export function NoiseDissolve({ zh, roughness, duration }: {
  zh: boolean;
  roughness: number;
  duration: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [night, setNight] = useState(false);
  const stable = useRef(false);
  const toggle = useRef<(x: number, y: number) => void>(() => {});
  const cancel = useRef(() => {});
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = canvas.current!;
    const ctx = node.getContext("2d")!;
    const scenes = [landscape(false), landscape(true)];
    const output = ctx.createImageData(width, height);
    const pixels = new Uint32Array(output.data.buffer);
    const colors = scenes.map(image => new Uint32Array(image.data.buffer));
    const field = new Float32Array(width * height);
    let grain: Float32Array | undefined;
    let frame = 0;
    let progress = 0;
    let target = 0;

    function finish(value: boolean) {
      cancelAnimationFrame(frame);
      frame = 0;
      stable.current = value;
      setNight(value);
      ctx.putImageData(scenes[Number(value)], 0, 0);
      node.dataset.active = "false";
    }
    function prepare(cx: number, cy: number) {
      const far = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
      const cached = grain;
      grain ??= new Float32Array(field.length);
      for (let i = 0; i < field.length; i++) {
        const x = i % width, y = Math.floor(i / width);
        if (!cached) grain[i] = .5 * noise(x / 71, y / 71) + .3 * noise(x / 19, y / 19) + .2 * noise(x / 3, y / 3);
        field[i] = dissolveThreshold(Math.hypot(x - cx, y - cy) / far, grain[i], roughness);
      }
    }
    toggle.current = (x, y) => {
      if (reduced) return finish(!stable.current);
      if (!frame) {
        prepare(x, y);
        progress = 0;
        target = 1;
      } else {
        cancelAnimationFrame(frame);
        target = 1 - target;
      }
      node.dataset.active = "true";
      const start = performance.now();
      const from = progress;
      const source = colors[Number(stable.current)];
      const destination = colors[Number(!stable.current)];
      function tick(now: number) {
        const delta = Math.max(0, now - start) / duration;
        progress = target ? Math.min(1, from + delta) : Math.max(0, from - delta);
        if (progress === target) return finish(target ? !stable.current : stable.current);
        for (let i = 0; i < field.length; i++) {
          const edge = progress - field[i];
          pixels[i] = edge < 0 ? source[i] : edge < .008 ? 0xffbcf5ff : destination[i];
        }
        ctx.putImageData(output, 0, 0);
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    };
    cancel.current = () => finish(stable.current);
    finish(stable.current);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && frame) finish(target ? !stable.current : stable.current);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [duration, reduced, roughness]);

  return (
    <button type="button" aria-pressed={night} aria-label={zh ? "切换灯塔夜景" : "Toggle lighthouse night view"}
      className="relative block w-full cursor-pointer rounded-2xl shadow-md outline-offset-4 focus-visible:outline-2"
      onClick={e => {
        const rect = e.currentTarget.getBoundingClientRect();
        toggle.current(e.detail ? (e.clientX - rect.left) / rect.width * width : width / 2,
          e.detail ? (e.clientY - rect.top) / rect.height * height : height / 2);
      }}
      onKeyDown={e => {
        if (e.key === "Escape") cancel.current();
        if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
      }}>
      <canvas ref={canvas} aria-hidden className="block w-full rounded-2xl" width={width} height={height} />
    </button>
  );
}
