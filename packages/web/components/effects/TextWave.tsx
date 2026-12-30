"use client";
import { useState } from "react";
import { row, frame, accent, useClock } from "./interaction-tools";

export function TextWave({ zh, height, period }: { zh: boolean; height: number; period: number }) {
  const label = zh ? "文字波浪" : "Text Wave";
  const [paused, setPaused] = useState(false);
  const { ref, time } = useClock(!paused);
  const phase = (time % period) / period;
  const loop = {
    ref,
    "aria-pressed": paused,
    "aria-label": label,
    onClick: () => setPaused((v) => !v),
  };
  const word = zh ? "随波起伏" : "Ripple";
  return (
    <button
      type="button"
      {...loop}
      aria-label={word}
      style={{ ...frame, ...row, gap: 2, height: 112, fontSize: 36, fontWeight: 700 }}
    >
      {Array.from(word).map((c, i) => (
        <span
          key={i}
          aria-hidden
          style={{
            color: i % 2 ? accent : "inherit",
            transform: "translateY(" + height * Math.sin(phase * Math.PI * 2 - i * 0.7) + "px)",
          }}
        >
          {c}
        </span>
      ))}
    </button>
  );
}
