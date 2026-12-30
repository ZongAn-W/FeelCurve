"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Choices, box, colors } from "./control-parts";

export function PeriodBars({
  zh,
  height,
  duration,
}: {
  zh: boolean;
  height: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  const data = [
    [1, 4, 3, 5, 2, 6],
    [4, 6, 5, 8, 3, 2],
    [8, 7, 4, 3, 9, 5],
  ][n];
  return (
    <div style={box}>
      <output>{data.reduce((a, b) => a + b, 0)} kWh</output>
      <div style={{ ...row, alignItems: "end", height }}>
        {data.map((v, i) => (
          <span
            key={i}
            style={{
              width: 19,
              height: (height * v) / 9,
              background: colors[i % 3],
              borderRadius: "6px 6px 2px 2px",
              transition: "height " + ms + "ms",
            }}
          />
        ))}
      </div>
      <Choices
        labels={zh ? ["日", "周", "月"] : ["Day", "Week", "Month"]}
        value={n}
        change={set}
        ms={ms}
      />
    </div>
  );
}
