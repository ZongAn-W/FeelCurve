"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { buttonBase, clamp, focusRing, Icon } from "./motion-kit";

type Props = { zh: boolean; blur: number; duration: number; scale: number };

function CoverScene() {
  return (
    <svg aria-hidden className="size-full" viewBox="0 0 300 160" preserveAspectRatio="xMidYMid slice">
      <rect width="300" height="160" fill="#ffac78"/>
      <circle cx="178" cy="65" r="48" fill="#ffe8a4"/>
      <path fill="#de6b5c" d="M0 110 66 41 139 90 210 62 300 95v65H0Z"/>
      <path fill="#803d5c" d="M0 35 75 74 92 69 135 92 243 62 300 34v100H0Z"/>
      <path fill="#5a698b" d="M0 90h300v70H0Z"/>
      {Array.from({length: 15}, (_, i) => (
        <path key={i} stroke="#ffca8d" strokeWidth={1.5} strokeLinecap="round"
          d={`M${150 + 16 * Math.sin(i * 7)} ${92 + i*4}h${60 - i * 3}`}/>
      ))}
      <path fill="#2d2542" d="M0 75 67 104 97 130 152 160H0ZM300 65 239 105 206 130 300 117Z"/>
      <path fill="#17192f" d="M0 115 148 160H0ZM300 133 179 160h121Z"/>
      <path fill="none" stroke="#612743" strokeWidth="2" strokeLinecap="round" d="M106 33q6-3 11 4 3-8 10-6m-36 9q3-2 7 2 1-5 6-4"/>
    </svg>
  );
}

export function ProgressiveImageBlur({ zh, blur, duration, scale }: Props) {
  const reduced = useReducedMotion();
  const raf = useRef<number | null>(null);
  const [progress, setProgress] = useState(1);
  const [loading, setLoading] = useState(false);
  const [runs, setRuns] = useState(0);
  const blurPx = clamp(blur, 0, 40);
  const scaleBy = Math.max(1, scale);
  const runMs = Math.max(80, duration);
  useEffect(() => {
    return () => {
      if (raf.current !== null) {
        cancelAnimationFrame(raf.current);
        raf.current = null;
      }
    };
  }, []);
  useEffect(() => {
    if (!reduced) return;
    if (raf.current !== null) {
      cancelAnimationFrame(raf.current);
      raf.current = null;
    }
    setLoading(false);
    setProgress(1);
  }, [reduced]);
  const reload = () => {
    if (raf.current !== null) {
      cancelAnimationFrame(raf.current);
      raf.current = null;
    }
    setRuns((value) => value + 1);
    if (reduced) {
      setProgress(1);
      setLoading(false);
      return;
    }
    setProgress(0);
    setLoading(true);
    const startedAt = performance.now();
    const tick = (now: number) => {
      const next = clamp((now - startedAt) / runMs, 0, 1);
      setProgress(next);
      if (next >= 1) {
        setLoading(false);
        raf.current = null;
      } else {
        raf.current = requestAnimationFrame(tick);
      }
    };
    raf.current = requestAnimationFrame(tick);
  };
  const p = reduced ? 1 : clamp(progress, 0, 1);
  const isBlurred = loading && !reduced && p < 1;
  return (
    <div className="relative w-full">
      <div
        role="img"
        aria-label={zh ? "落日映在群山间的湖面上" : "Sunset over a mountain lake"}
        className="relative h-[176px] w-full overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-sm"
      >
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            filter: isBlurred ? `blur(${blurPx}px)` : "none",
            transform: isBlurred ? `scale(${scaleBy})` : "scale(1)",
            transformOrigin: "center",
          }}
        >
          <CoverScene />
        </div>
        <div
          aria-hidden
          className="absolute inset-0"
          style={{ opacity: p, willChange: isBlurred ? "opacity" : undefined }}
        >
          <CoverScene />
        </div>
      </div>
      <div className="absolute bottom-3 right-3">
        <span role="status" aria-live="polite" className="sr-only">
          {isBlurred
            ? zh
              ? `正在从模糊过渡到清晰，已完成 ${Math.round(p * 100)}%`
              : `Sharpening from blurred to clear, ${Math.round(p * 100)}% done`
            : runs === 0
              ? zh
                ? "预览已清晰，已完成"
                : "Preview is clear and ready"
              : zh
                ? "重新加载已完成，预览清晰"
                : "Reload complete. Preview is clear"}
        </span>
        <button
          type="button"
          style={{ color: "white", background: "#101326b8", padding: "7px 12px", fontSize: 12 }}
          onClick={reload}
          aria-label={isBlurred ? (zh ? "重新开始清晰化" : "Restart sharpening") : zh ? "重新加载预览" : "Reload preview"}
          className={`${buttonBase} shrink-0 gap-1.5 px-3 py-1.5 text-[11px] ${focusRing}`}
        >
          <Icon name="play" size={15} />
          {isBlurred ? (zh ? "重新开始" : "Restart") : zh ? "重新加载" : "Reload"}
        </button>
      </div>
    </div>
  );
}
