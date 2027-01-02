"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, Icon, useRaf } from "./motion-kit";

type Props = { zh: boolean; size: number; progressMs: number; successMs: number };
type Phase = "idle" | "uploading" | "success";

export function UploadProgress({ zh, size, progressMs, successMs }: Props) {
  const sky = useId();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const start = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const run = useRef(0);
  useEffect(
    () => () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    },
    [],
  );
  useRaf(phase === "uploading", () => {
    const elapsed = performance.now() - start.current;
    const next = Math.min(1, elapsed / progressMs);
    setProgress(next);
    if (next >= 1) {
      const current = run.current;
      setPhase("success");
      timer.current = window.setTimeout(() => {
        if (current === run.current) {
          setPhase("idle");
          setProgress(0);
        }
      }, successMs);
    }
  });
  const press = () => {
    run.current += 1;
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    if (phase === "uploading") {
      setPhase("idle");
      setProgress(0);
      return;
    }
    start.current = performance.now();
    setProgress(0);
    setPhase("uploading");
  };
  const radius = (size - 6) / 2;
  const circumference = 2 * Math.PI * radius;
  const active = phase === "uploading";
  const complete = phase === "success";
  const percent = Math.floor(progress * 100);
  const label = active
    ? zh
      ? "取消上传"
      : "Cancel upload"
    : complete
      ? zh
        ? "上传完成"
        : "Upload complete"
      : zh
        ? "开始上传"
        : "Start upload";
  const accent = complete ? "#149675" : "#416ee6";
  const ms = reduced ? 0 : 320;
  const shift = "transform " + ms + "ms cubic-bezier(.21,.85,.32,1.23)";
  return (
    <button
      type="button"
      aria-label={active ? label + " " + percent + "%" : label}
      onClick={press}
      onKeyDown={(e) => {
        if (e.repeat && e.key === "Enter") e.preventDefault();
        if (e.key === "Escape" && active) press();
      }}
      className={`relative flex w-full items-center justify-between gap-2 rounded-[24px] text-left ${focusRing}`}
      style={{
        padding: "20px 18px",
        background: "linear-gradient(145deg,var(--demo-panel,#303543),var(--demo-inset,#171921))",
        boxShadow: "inset 0 1px 2px #b1bedb40,0 12px 28px -12px #09163155",
      }}
    >
      <span className="min-w-0 flex-1">
        <span aria-hidden className="relative mb-3 ml-1 block aspect-[3/2] w-[78%] max-w-[132px]">
          {[-12, 8].map((a, i) => (
            <span
              key={a}
              className="absolute inset-0 rounded-xl"
              style={{
                background: i ? "#abc7fb" : "#658ce6",
                boxShadow: "0 2px 6px #13234b33",
                transform: active ? "rotate(0deg)" : `rotate(${a}deg)`,
                transition: shift,
              }}
            />
          ))}
          <svg
            className="relative size-full rounded-xl shadow-md"
            viewBox="0 0 144 96"
            style={{
              border: "3px solid white",
              transform: active ? "translateY(-5px)" : complete ? "rotate(-4deg)" : "none",
              transition: shift,
            }}
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id={sky} x2="0" y2="1">
                <stop stopColor="#6170c0" />
                <stop offset=".55" stopColor="#ffa376" />
                <stop offset="1" stopColor="#ffe6a4" />
              </linearGradient>
            </defs>
            <rect width="144" height="96" fill={`url(#${sky})`} />
            <circle cx="99" cy="39" r="17" fill="#fff2b0" />
            <path d="M0 55 40 30 61 47 70 41 96 64 144 41V96H0Z" fill="#655ca4" />
            <path d="M0 58 42 66 66 60 102 74 144 50V96H0Z" fill="#262c60" />
            <path d="M0 83Q63 62 144 87V96H0Z" fill="#fa9369" />
            {active && (
              <>
                <rect width="144" height={96 * (1 - progress)} fill="#13214d90" />
                <path d={`M0 ${96 * (1 - progress)}h144`} stroke="#fff" strokeWidth="2" />
              </>
            )}
          </svg>
        </span>
        <span className="block truncate text-sm font-bold">Sunset.jpg</span>
        <span className="block text-xs tabular-nums text-muted">
          {active && `${(Math.floor(progress * 48) / 10).toFixed(1)} / `}4.8 MB
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-center gap-2">
        <span
          className="relative grid place-items-center rounded-full"
          style={{
            width: size,
            height: size,
            background: active ? "var(--color-surface)" : accent,
            color: active ? "var(--color-ink)" : "white",
            boxShadow: "0 5px 15px " + accent + "32,inset 0 2px 3px #ffffff4a",
            transition: shift,
            transform: complete ? "scale(1.05)" : "none",
          }}
        >
          <svg width={size} height={size} className="-rotate-90" aria-hidden>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeOpacity=".14"
              strokeWidth="5"
            />
            {active && (
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#658cff"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
              />
            )}
          </svg>
          <span
            className="absolute grid place-items-center text-sm font-bold tabular-nums"
            style={{ transform: complete ? "scale(1.13)" : "scale(1)", transition: shift }}
          >
            {active ? percent + "%" : <Icon name={complete ? "check" : "upload"} size={size * 0.43} />}
          </span>
        </span>
        <span className="text-xs font-medium" aria-live="polite">
          {label}
        </span>
      </span>
    </button>
  );
}
