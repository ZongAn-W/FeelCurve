"use client";
import { useState } from "react";
import { frame, accent, useClock } from "./interaction-tools";

export function StarfieldWarp({
  zh,
  count,
  period,
}: {
  zh: boolean;
  count: number;
  period: number;
}) {
  const label = zh ? "星轨穿梭" : "Starfield Warp";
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
      <svg viewBox="0 0 280 156" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: count }, (_, i) => {
          const t = (phase + ((i * 37) % 101) / 101) % 1,
            r = t * t * 175,
            a = i * 2.399963;
          const x = Math.sin(a),
            y = Math.cos(a);
          return (
            <line
              key={i}
              x1={140 + r * x}
              y1={78 + r * y}
              x2={140 + r * x * (1 + 0.24 * t)}
              y2={78 + r * y * (1 + 0.24 * t)}
              stroke={i % 3 ? accent : "currentColor"}
              strokeWidth={1 + 2 * t}
              opacity={Math.sin(t * Math.PI)}
              strokeLinecap="round"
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
