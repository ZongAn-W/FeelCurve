"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { dunes, night } from "./studio-art";

const cells = Array.from({ length: 96 }, (_, i) => {
  const col = i % 12,
    row = Math.floor(i / 12);
  const phase = (col + row * 0.48 + ((i * 17) % 13) / 6) / 16;
  return { col, row, phase, dx: Math.cos(i * 2.4).toFixed(4), dy: Math.sin(i * 2.4).toFixed(4) };
});

export function PixelDissolve({
  zh,
  spread,
  duration,
}: {
  zh: boolean;
  spread: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [open, reveal] = useState(false);
  const [moving, animate] = useState(false);
  const tiles = useRef<HTMLSpanElement>(null);
  // A reversal retires the previous group of transitions.
  useEffect(() => {
    if (!moving) return;
    let current = true;
    const animations = tiles.current!.getAnimations({ subtree: true });
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (current) animate(false);
    });
    return () => {
      current = false;
    };
  }, [open, moving, ms, spread]);
  return (
    <button
      type="button"
      aria-pressed={open}
      aria-label={zh ? "图片像素消散" : "Pixel dissolve"}
      className="relative aspect-[8/5] w-full overflow-hidden rounded-[22px] shadow-lg focus-visible:outline-2"
      style={{ background: night + " center / cover", "--poster": dunes } as CSSProperties}
      onKeyDown={(e) => {
        if (e.repeat && e.key === "Enter") e.preventDefault();
      }}
      onClick={() => {
        animate(ms > 0);
        reveal(!open);
      }}
    >
      <span
        ref={tiles}
        aria-hidden
        className="absolute inset-0 grid grid-cols-12 grid-rows-8"
        style={{ visibility: !ms || !moving ? "hidden" : "visible" }}
      >
        {cells.map(({ col, row, phase, dx, dy }, i) => {
          const timing = `${ms * 0.58}ms cubic-bezier(.35,.04,.55,1) ${ms * 0.42 * (open ? phase : 1 - phase)}ms`;
          return (
            <span
              key={i}
              style={{
                backgroundImage: "var(--poster)",
                backgroundSize: "1200% 800%",
                backgroundPosition: `${((col / 11) * 100).toFixed(4)}% ${((row / 7) * 100).toFixed(4)}%`,
                opacity: open ? 0 : 1,
                transform: open
                  ? `translate(${+dx * spread}px,${+dy * spread}px) rotate(${((i % 9) - 4) * 14}deg) scale(.14)`
                  : "none",
                transition: ms ? `transform ${timing},opacity ${timing}` : "none",
              }}
            />
          );
        })}
      </span>
      <span
        aria-hidden
        className="absolute inset-0"
        style={{
          background: "var(--poster) center / cover",
          visibility: !open && (!moving || !ms) ? "visible" : "hidden",
        }}
      />
      <span
        aria-hidden
        className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-[#10142599] text-white"
      >
        <svg width="22" viewBox="0 0 24 24" fill="currentColor">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <rect
              key={i}
              x={2 + (i % 3) * 7}
              y={2 + Math.floor(i / 3) * 7}
              width="5"
              height="5"
              rx="1"
              opacity={open ? 1 : 1 - i * 0.095}
            />
          ))}
        </svg>
      </span>
    </button>
  );
}
