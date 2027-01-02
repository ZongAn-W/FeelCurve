"use client";
import { useState } from "react";
import { frame, useClock } from "./interaction-tools";

export function FloatingBokeh({ zh, blur, period }: { zh: boolean; blur: number; period: number }) {
  const label = zh ? "漂浮光斑" : "Floating Bokeh";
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
      {Array.from({ length: 8 }, (_, i) => {
        const a = i * 2.4 + phase * Math.PI * 2;
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              width: 48 + i * 9,
              height: 48 + i * 9,
              background: "hsl(" + (180 + i * 23) + " 88% 63%)",
              opacity: 0.62,
              filter: "blur(" + blur + "px)",
              borderRadius: "50%",
              transform:
                "translate(" + Math.cos(a) * 108 + "px," + Math.sin(a * 2 + i) * 54 + "px)",
            }}
          />
        );
      })}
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
