"use client";
import { useState } from "react";
import { center, frame, accent, landscape, useClock } from "./interaction-tools";

export function VinylPlayer({ zh, angle, period }: { zh: boolean; angle: number; period: number }) {
  const label = zh ? "黑胶唱片播放器" : "Vinyl Player";
  const [running, setRunning] = useState(false);
  const { ref, time, reduced } = useClock(running, 500);
  return (
    <button
      type="button"
      ref={ref}
      aria-label={label}
      aria-pressed={running}
      onClick={() => setRunning(!running)}
      style={{ ...frame, width: 216 }}
    >
      <span
        style={{
          ...center,
          position: "absolute",
          left: 14,
          width: 136,
          height: 136,
          borderRadius: "50%",
          background:
            "repeating-radial-gradient(circle,#38384799 0 1px,transparent 2px 4px),conic-gradient(#15151d,#666776,#191921,#181820,#717287,#15151d)",
          transform: "rotate(" + (time / period) * 360 + "deg)",
        }}
      >
        <span
          style={{
            ...center,
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: landscape(2),
            color: "white",
          }}
        >
          ●
        </span>
      </span>
      <span
        style={{
          position: "absolute",
          right: 26,
          top: 18,
          width: 7,
          height: 88,
          borderRadius: 6,
          background: "currentColor",
          transformOrigin: "top",
          transform: "rotate(" + (running ? angle + 10 : 10) + "deg)",
          transition: reduced ? "none" : "transform 500ms",
        }}
      >
        <span
          style={{
            position: "absolute",
            bottom: 0,
            left: -3,
            width: 13,
            height: 22,
            borderRadius: 3,
            background: accent,
          }}
        />
      </span>
      <span style={{ position: "absolute", bottom: 11, right: 21 }}>{running ? "Ⅱ" : "▶"}</span>
    </button>
  );
}
