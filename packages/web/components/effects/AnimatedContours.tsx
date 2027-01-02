"use client";
import { useState } from "react";
import { frame, useClock } from "./interaction-tools";

export function AnimatedContours({
  zh,
  height,
  period,
}: {
  zh: boolean;
  height: number;
  period: number;
}) {
  const label = zh ? "流动等高线" : "Animated Contours";
  const [paused, setPaused] = useState(false);
  const { ref, time } = useClock(!paused);
  const phase = (time % period) / period;
  const loop = {
    ref,
    "aria-pressed": paused,
    "aria-label": label,
    onClick: () => setPaused((v) => !v),
  };
  return (
    <button type="button" {...loop} style={{ ...frame, border: 0, boxShadow: "none" }}>
      <svg viewBox="0 0 280 156" width="100%" height="100%" preserveAspectRatio="none" fill="none">
        {Array.from({ length: 19 }, (_, i) => {
          const path = Array.from({ length: 71 }, (_, j) => {
            const x = j * 4,
              t = phase * 2 * Math.PI;
            return (
              (j ? "L" : "M") +
              x +
              " " +
              (
                6 +
                i * 8 +
                height *
                  (Math.sin(x * 0.024 + t + i * 0.16) + 0.55 * Math.sin(x * 0.05 - t + i * 0.1))
              ).toFixed(2)
            );
          });
          return (
            <path
              key={i}
              d={path.join(" ")}
              stroke={"hsl(" + (170 + i * 5) + " 69% 51%)"}
              strokeWidth={1.6}
            />
          );
        })}
      </svg>
      <span
        style={{
          position: "absolute",
          right: 10,
          bottom: 8,
          background: "var(--color-surface)",
          padding: "2px 8px",
          borderRadius: 10,
          fontSize: 12,
        }}
      >
        {paused ? "▶" : "Ⅱ"}
      </span>
    </button>
  );
}
