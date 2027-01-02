"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, spring } from "./interaction-tools";
import { tray as box, teal } from "./surface-parts";

export function DecibelMeter({
  zh,
  arc,
  duration,
}: {
  zh: boolean;
  arc: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [value, set] = useState(-12);
  const angle = ((value + 60) / 66) * arc - arc / 2;
  return (
    <div style={box}>
      <svg width="196" height="98" viewBox="-98 -98 196 98" aria-hidden>
        {Array.from({ length: 23 }, (_, i) => (
          <path
            key={i}
            d="M0 -72V-86"
            stroke={i >= 20 ? "#e34346" : "currentColor"}
            strokeWidth={i % 2 ? 1 : 3}
            transform={"rotate(" + (i / 22 - 0.5) * arc + ")"}
          />
        ))}
        <path
          d="M0 0V-81"
          stroke="#e34346"
          strokeWidth="4"
          style={{
            transform: "rotate(" + angle + "deg)",
            transition: "transform " + ms + "ms " + spring,
          }}
        />
        <circle r="9" fill="currentColor" />
      </svg>
      <div style={row}>
        <input
          type="range"
          style={{ accentColor: teal }}
          aria-label={zh ? "增益" : "Gain"}
          min={-60}
          max={6}
          value={value}
          onChange={(e) => set(+e.target.value)}
        />
        <output style={{ color: value >= 0 ? "#dc4045" : "inherit", width: 66, fontWeight: 700 }}>
          {value >= 0 ? "● " : ""}
          {value}dB
        </output>
      </div>
    </div>
  );
}
