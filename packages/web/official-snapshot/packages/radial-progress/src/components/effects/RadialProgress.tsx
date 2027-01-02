"use client";

import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; size: number; stroke: number; tickMs: number };

export function RadialProgress({ zh, size, stroke, tickMs }: Props) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(25);
  const radius = (size - stroke) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress / 100);
  return (
    <div className="flex w-full flex-col items-center gap-3 py-3">
      <button
        type="button"
        role="progressbar"
        aria-label={zh ? "资料完成度" : "Profile completion"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-valuetext={`${progress}%`}
        className={`relative grid place-items-center rounded-full ${focusRing}`}
        style={{ width: size, height: size, boxShadow: "0 0 0 7px var(--color-surface), 0 6px 22px #0002" }}
        onClick={() => setProgress((value) => clamp(value + 25, 0, 100))}
        onKeyDown={(event) => {
          let next = progress;
          if (event.key === "ArrowRight" || event.key === "ArrowUp") next = progress + 10;
          else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = progress - 10;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = 100;
          else return;
          event.preventDefault();
          setProgress(clamp(next, 0, 100));
        }}
      >
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="-rotate-90">
          <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--color-surface-3)" strokeWidth={stroke} />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={progress === 100 ? "#16af81" : "#fb794c"}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: reduced ? "none" : `stroke-dashoffset ${tickMs}ms ease` }}
          />
        </svg>
        <span className="absolute text-base font-semibold tabular-nums text-ink" aria-hidden>
          {progress}%
        </span>
      </button>
      <p className="mt-2 text-xs font-medium text-muted">
        {zh ? "资料完成度" : "Profile completion"}
      </p>
    </div>
  );
}
