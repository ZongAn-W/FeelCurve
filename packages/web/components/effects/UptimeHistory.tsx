"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Key, Choices, box } from "./control-parts";

export function UptimeHistory({
  zh,
  height,
  duration,
}: {
  zh: boolean;
  height: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0),
    [day, pick] = useState(0);
  const data = [
    [98, 92, 55, 80, 100, 48, 90],
    [76, 51, 65, 91, 78, 100, 56],
  ][n];
  return (
    <div style={box}>
      <Choices
        labels={zh ? ["主机", "网关"] : ["Server", "Gateway"]}
        value={n}
        change={set}
        ms={ms}
      />
      <div style={{ ...row, alignItems: "end", gap: 6, height }}>
        {data.map((v, i) => (
          <Key
            key={i}
            aria-label={(zh ? "第 " + (i + 1) + " 天" : "Day " + (i + 1)) + " " + v + "%"}
            aria-pressed={i === day}
            onClick={() => pick(i)}
            style={{
              height: (v * height) / 100,
              minWidth: 22,
              minHeight: 12,
              borderRadius: 7,
              background: v < 80 ? "#de7143" : "#129d8b",
              opacity: i === day ? 1 : 0.55,
              transition: "height " + ms + "ms,opacity " + ms + "ms",
            }}
          />
        ))}
      </div>
      <output>
        {zh ? "第 " + (day + 1) + " 天" : "Day " + (day + 1)} · {data[day]}%
      </output>
    </div>
  );
}
