"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Key, box, tint } from "./control-parts";

export function RatingDistribution({
  zh,
  thickness,
  duration,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(-1);
  const data = [10, 5, 3, 1, 1];
  return (
    <div style={{ ...box, gap: 0 }}>
      <output>
        {n < 0 ? (zh ? "共 20 条" : "20 reviews") : data[n] + " · " + data[n] * 5 + "%"}
      </output>
      {data.map((v, i) => (
        <Key
          key={i}
          aria-pressed={n === i}
          onClick={() => set(n === i ? -1 : i)}
          style={{
            ...row,
            width: "96%",
            minHeight: 26,
            padding: 1,
            background: "transparent",
            color: "inherit",
            opacity: n === -1 || n === i ? 1 : 0.55,
            transition: "opacity " + ms + "ms",
          }}
        >
          {5 - i} ★
          <span style={{ width: "64%", height: thickness + 4, borderRadius: 6, background: tint }}>
            <span
              style={{
                display: "block",
                height: "100%",
                width: v * 5 + "%",
                background: "#db842c",
                borderRadius: 6,
                transform: n === i ? "scaleY(1.5)" : "none",
                transition: "transform " + ms + "ms",
              }}
            />
          </span>
          <span style={{ width: 22 }}>{v}</span>
        </Key>
      ))}
    </div>
  );
}
