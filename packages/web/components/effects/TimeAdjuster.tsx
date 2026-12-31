"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { panel, row } from "./interaction-tools";
import { Key, Reveal, stack } from "./control-parts";

export function TimeAdjuster({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [value, set] = useState([7, 55]);
  return (
    <div style={{ ...panel, ...row, padding: 8, gap: 23 }}>
      <span
        aria-hidden
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          fontSize: 24,
        }}
      >
        :
      </span>
      {value.map((v, i) => {
        const cycle = i ? 60 : 24;
        const step = i ? 5 : 1;
        const change = (dir: number) =>
          set((prev) => prev.map((x, j) => (j !== i ? x : (x + dir * step + cycle) % cycle)));
        const name = i ? (zh ? "分钟" : "minutes") : zh ? "小时" : "hours";
        return (
          <div style={stack} key={i} role="group" aria-label={name}>
            <Key aria-label={(zh ? "增加" : "Increase ") + name} onClick={() => change(1)}>
              ▲
            </Key>
            <Reveal key={v} ms={ms} distance={travel}>
              <output style={{ fontSize: 26, fontVariantNumeric: "tabular-nums" }}>
                {String(v).padStart(2, "0")}
              </output>
            </Reveal>
            <Key aria-label={(zh ? "减少" : "Decrease ") + name} onClick={() => change(-1)}>
              ▼
            </Key>
          </div>
        );
      })}
    </div>
  );
}
