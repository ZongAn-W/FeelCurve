"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, accent } from "./interaction-tools";
import { Key, box } from "./control-parts";

export function MuteMemory({
  zh,
  thickness,
  duration,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [v, set] = useState(60),
    [mute, silence] = useState(false);
  return (
    <div style={box}>
      <div style={row}>
        <svg width="80" height="62" viewBox="0 0 80 62" aria-hidden>
          <path fill={accent} d="M9 21H20L38 7V55L20 41H9Z" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={
                "M" +
                (46 + i * 8) +
                " " +
                (20 - i * 5) +
                " q" +
                (10 + i * 4) +
                " " +
                (11 + i * 5) +
                " 0 " +
                (22 + i * 10)
              }
              stroke="currentColor"
              strokeWidth={thickness}
              fill="none"
              style={{ opacity: !mute && v > i * 33 ? 1 : 0, transition: "opacity " + ms + "ms" }}
            />
          ))}
        </svg>
        <output style={{ width: 54 }}>{mute ? 0 : v}%</output>
      </div>
      <div style={row}>
        <input
          aria-label={zh ? "音量" : "Volume"}
          type="range"
          value={v}
          onChange={(e) => {
            silence(false);
            set(+e.target.value);
          }}
        />
        <Key aria-pressed={mute} onClick={() => silence(!mute)}>
          {mute ? (zh ? "恢复" : "Restore") : zh ? "静音" : "Mute"}
        </Key>
      </div>
    </div>
  );
}
