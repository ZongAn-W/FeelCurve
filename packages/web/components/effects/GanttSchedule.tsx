"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Key, box, tint, colors } from "./control-parts";

export function GanttSchedule({
  zh,
  radius,
  duration,
}: {
  zh: boolean;
  radius: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  const spans = [
    [1, 2],
    [2, 4],
    [4, 5],
  ];
  const tasks = zh ? ["构思", "绘制", "交付"] : ["Plan", "Draw", "Ship"];
  return (
    <div style={box}>
      <output>
        {tasks[n]} · 06/0{spans[n][0]} – 06/0{spans[n][1]}
      </output>
      <div
        style={{
          width: "100%",
          background: "repeating-linear-gradient(90deg," + tint + " 0 1px,transparent 1px 20%)",
        }}
      >
        {spans.map(([a, b], i) => (
          <Key
            key={i}
            aria-pressed={n === i}
            onClick={() => set(i)}
            style={{
              height: 34,
              minHeight: 0,
              marginBlock: 4,
              marginLeft: (a - 1) * 20 + "%",
              width: (b - a + 1) * 20 + "%",
              background: colors[i],
              color: "white",
              borderRadius: radius,
              padding: 0,
              opacity: n === i ? 1 : 0.78,
              transform: "scaleY(" + (n === i ? 1 : 0.84) + ")",
              transition: "all " + ms + "ms",
            }}
          >
            {tasks[i]}
          </Key>
        ))}
      </div>
    </div>
  );
}
