"use client";
import { useState } from "react";
import { frame, useClock } from "./interaction-tools";

export function ParticleVortex({
  zh,
  count,
  period,
}: {
  zh: boolean;
  count: number;
  period: number;
}) {
  const label = zh ? "交互粒子漩涡" : "Particle Vortex";
  const [paused, setPaused] = useState(false);
  const { ref, time } = useClock(!paused);
  const phase = (time % period) / period;
  const loop = {
    ref,
    "aria-pressed": paused,
    "aria-label": label,
    onClick: () => setPaused((v) => !v),
  };
  const [origin, setOrigin] = useState([140, 78]);
  return (
    <button
      type="button"
      {...loop}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOrigin([(280 * (e.clientX - r.left)) / r.width, (156 * (e.clientY - r.top)) / r.height]);
      }}
      onPointerLeave={() => setOrigin([140, 78])}
      style={{ ...frame, border: 0, boxShadow: "none" }}
    >
      <svg viewBox="0 0 280 156" width="100%" height="100%" preserveAspectRatio="none">
        {Array.from({ length: count }, (_, i) => {
          const r = 6 + (110 * i) / count,
            a = 2 * Math.PI * (phase + (i % 3) / 3) - r * 0.05;
          return (
            <circle
              key={i}
              r={1.5 + (2 * i) / count}
              cx={origin[0] + r * Math.cos(a)}
              cy={origin[1] + r * Math.sin(a)}
              fill={"hsl(" + (166 + (120 * i) / count) + " 75% 55%)"}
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
