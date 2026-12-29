"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { focusRing, Icon, useRaf } from "./motion-kit";

type Props = { zh: boolean; size: number; progressMs: number; successMs: number };
type Phase = "idle" | "uploading" | "success";

export function UploadProgress({ zh, size, progressMs, successMs }: Props) {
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
    ? zh ? "取消上传" : "Cancel upload"
    : complete ? zh ? "上传完成" : "Upload complete"
    : zh ? "开始上传" : "Start upload";
  const accent = complete ? "#0c8567" : "#3460db";
  return (
    <button
      type="button"
      aria-label={active ? `${label} ${percent}%` : label}
      className={`group flex w-full items-center justify-between gap-2 rounded-2xl text-left ${focusRing}`}
      style={{
        background: "var(--color-surface)",
        border: "1px solid var(--color-line)",
        padding: "20px 16px",
        boxShadow: "0 10px 24px -14px #07183650",
      }}
      onClick={press}
    >
      <span className="min-w-0">
        <span aria-hidden className="relative mb-3 block h-12 w-16">
          <span className="absolute inset-0 -rotate-12 rounded-[8px] bg-[#8bb4ff]"/>
          <svg className="relative rounded-[8px] border-2 border-white shadow-sm" viewBox="0 0 64 48">
            <path fill="#f7be87" d="M0 0h64v48H0z"/>
            <circle cx="43" cy="15" r="9" fill="#fff4cc"/>
            <path d="M0 34 17 12 41 38 58 21 64 28V48H0Z" fill="#4965bf"/>
            <path d="M0 24 21 39 42 30 64 43V48H0Z" fill="#192e68"/>
          </svg>
        </span>
        <span className="block truncate text-sm font-semibold">Sunset.jpg</span>
        <span className="block truncate text-xs tabular-nums text-muted">
          {active && `${(progress * 4.8).toFixed(1)} / `}4.8 MB
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-center gap-2">
        <span className="relative grid place-items-center rounded-full motion-safe:transition-transform motion-safe:group-active:scale-95"
          style={{ width: size, height: size, background: active ? "transparent" : accent, color: active ? "var(--color-ink)" : "white" }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
            <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeOpacity=".14" strokeWidth="5" />
            {active && (
              <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#628aff"
                strokeWidth="5" strokeLinecap="round" strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)} />
            )}
          </svg>
          <span className="absolute grid place-items-center text-sm font-semibold tabular-nums"
            style={{ transform: complete ? "scale(1.12)" : "scale(1)", transition: reduced ? "none" : "transform 220ms cubic-bezier(.2,1.8,.4,1)" }}>
            {active ? `${percent}%` : <Icon name={complete ? "check" : "upload"} size={size * .42} />}
          </span>
        </span>
        <span className="text-xs font-medium" aria-live="polite">{label}</span>
      </span>
    </button>
  );
}
