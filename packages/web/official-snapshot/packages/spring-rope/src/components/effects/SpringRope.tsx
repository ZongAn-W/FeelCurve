"use client";
import { controlSurface } from "./control-surfaces";
import { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { accent, clamp, useDrag } from "./interaction-tools";

export function SpringRope({
  zh,
  stretch,
  duration,
}: {
  zh: boolean;
  stretch: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "弹性绳索" : "Spring Rope";
  const [bounce, setBounce] = useState(0);
  const raf = useRef(0);
  function stop() {
    cancelAnimationFrame(raf.current);
    setBounce(0);
  }
  useEffect(() => {
    setBounce(0);
    return () => cancelAnimationFrame(raf.current);
  }, [ms]);
  function release(y: number) {
    stop();
    if (!ms) return;
    const start = performance.now();
    function tick(now: number) {
      const t = clamp((now - start) / ms, 0, 1);
      setBounce(y * (1 - t) ** 2 * Math.cos(t * 6 * Math.PI));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
  }
  const { offset, handlers } = useDrag(
    (_x, y, canceled) => release(canceled ? 0 : clamp(y, -stretch, stretch)),
    true,
  );
  const d = offset ? clamp(offset.y, -stretch, stretch) : ms ? bounce : 0;
  return (
    <button
      type="button"
      {...handlers}
      style={{ ...handlers.style, ...controlSurface }}
      aria-label={label}
      onPointerDown={(e) => {
        stop();
        handlers.onPointerDown(e);
      }}
      onClick={(e) => {
        if (!e.detail) release(stretch);
      }}
    >
      <svg viewBox="0 0 240 150" width="100%" height="150">
        <path
          d={"M14 75 Q120 " + (75 + 2 * d) + " 226 75"}
          fill="none"
          stroke={accent}
          strokeWidth="4"
        />
        {[14, 226].map((x) => (
          <circle key={x} cx={x} cy="75" r="6" fill="currentColor" />
        ))}
        <circle cx="120" cy={75 + d} r="13" fill={accent} />
      </svg>
    </button>
  );
}
