"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row } from "./interaction-tools";
import { Key, box, tint } from "./control-parts";

export function SortableTable({
  zh,
  radius,
  duration,
}: {
  zh: boolean;
  radius: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [sort, set] = useState({ col: 0, dir: 1 });
  const data = [
    [12, 40],
    [28, 18],
    [20, 56],
  ];
  const order = [0, 1, 2].sort((a, b) => sort.dir * (data[a][sort.col] - data[b][sort.col]));
  return (
    <div style={box}>
      <div style={row}>
        {(zh ? ["库存", "销量"] : ["Stock", "Sales"]).map((v, i) => (
          <Key
            key={i}
            aria-pressed={sort.col === i}
            onClick={() => set({ col: i, dir: sort.col === i ? -sort.dir : 1 })}
          >
            {v} {sort.col === i ? (sort.dir > 0 ? "↑" : "↓") : "↕"}
          </Key>
        ))}
      </div>
      <div style={{ height: 96, width: "100%", position: "relative" }}>
        {data.map(([a, b], i) => (
          <div
            key={i}
            style={{
              ...row,
              position: "absolute",
              left: 0,
              right: 0,
              height: 29,
              borderRadius: radius,
              background: tint,
              transform: "translateY(" + order.indexOf(i) * 32 + "px)",
              transition: "transform " + ms + "ms",
              gap: 38,
            }}
          >
            <b>{"ABC"[i]}</b>
            <span>{a}</span>
            <span>{b}</span>
          </div>
        ))}
      </div>
      <span className="sr-only" aria-live="polite">
        {order.map((i) => "ABC"[i]).join(", ")}
      </span>
    </div>
  );
}
