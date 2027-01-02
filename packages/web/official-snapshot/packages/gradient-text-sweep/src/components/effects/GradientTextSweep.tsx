"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, mix, useRaf } from "./motion-kit";

type Props = { zh: boolean; sweepMs: number; angle: number; width: number };

export function GradientTextSweep({ zh, sweepMs, angle, width }: Props) {
  const reduced = useReducedMotion();
  const word = "FEELCURVE";
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [running, setRunning] = useState(false);
  const motion = useRef<{ from: number; to: number; start: number; duration: number } | null>(null);
  const hover = useRef(false);
  const focused = useRef(false);
  const begin = (to: number, from: number, duration: number) => {
    if (reduced) return;
    motion.current = { from, to, start: performance.now(), duration: Math.max(80, duration) };
    setRunning(true);
  };
  useRaf(running, (_, now) => {
    const current = motion.current;
    if (!current) return;
    const t = clamp((now - current.start) / current.duration, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = mix(current.from, current.to, eased);
    progressRef.current = value;
    setProgress(value);
    if (t >= 1) {
      motion.current = null;
      setRunning(false);
    }
  });
  const forward = () => {
    if (reduced) return;
    if (progressRef.current >= 0.999) return;
    if (running && motion.current && motion.current.to === 1) return;
    begin(1, progressRef.current, sweepMs * Math.max(0.25, 1 - progressRef.current));
  };
  const rewind = () => {
    if (reduced) return;
    if (hover.current || focused.current) return;
    if (progressRef.current <= 0.001 || progressRef.current >= 0.999) {
      progressRef.current = 0;
      setProgress(0);
      setRunning(false);
      motion.current = null;
      return;
    }
    begin(0, progressRef.current, sweepMs * Math.max(0.2, progressRef.current));
  };
  const position = -width + progress * (100 + width);
  const shine = progress > 0.001 && progress < 0.999 ? 1 : 0;
  const gradient = `linear-gradient(${angle}deg, #f04645, #ffbe49 48%, #f76441 54%, #dc325d)`;
  return (
    <div className="flex w-full items-center justify-center py-7" style={{ containerType: "inline-size" }}>
      <span
        tabIndex={0}
        role="text"
        aria-label={zh ? "扫光文字 FEELCURVE" : "Shimmering FEELCURVE"}
        className={`relative inline-block whitespace-nowrap rounded-lg text-[16cqw] font-bold italic leading-tight tracking-tight outline-none ${focusRing}`}
        onPointerEnter={() => {
          hover.current = true;
          forward();
        }}
        onPointerLeave={() => {
          hover.current = false;
          rewind();
        }}
        onFocus={() => {
          focused.current = true;
          forward();
        }}
        onBlur={() => {
          focused.current = false;
          rewind();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            progressRef.current = 0;
            setProgress(0);
            motion.current = null;
            begin(1, 0, sweepMs);
          }
          if (event.key === "Escape") {
            motion.current = null;
            setRunning(false);
            progressRef.current = 0;
            setProgress(0);
          }
        }}
      >
        <span
          aria-hidden
          className="block bg-clip-text text-transparent"
          style={{ backgroundImage: gradient, WebkitBackgroundClip: "text" }}
        >
          {word}
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-clip-text text-transparent"
          style={{
            backgroundImage: "linear-gradient(100deg, transparent 30%, rgba(255,255,255,.95) 50%, transparent 70%)",
            backgroundSize: `${width}% 100%`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: `${position * 100 / Math.max(1, 100 - width)}% 0`,
            WebkitBackgroundClip: "text",
            opacity: shine,
          }}
        >
          {word}
        </span>
      </span>
    </div>
  );
}
