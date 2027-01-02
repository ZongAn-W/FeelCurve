"use client";
import { plainSurface as surface, controlWell as inset } from "./control-surfaces";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState } from "react";
import { Action, hint, orange, spreadRow, ease } from "./motion-controls";

const counts = [10, 5, 3, 1, 1];
const reviews = [
  ["开箱就能用", "Great out of the box"],
  ["轻便，配色也好看", "Light and well designed"],
  ["手感不错，稍微偏大", "Good feel, a little large"],
  ["接口不太贴合", "The port feels loose"],
  ["收到时有破损", "Arrived damaged"],
];
export function RatingDistribution({
  zh,
  thickness,
  duration,
  emphasis = 4,
  lift = 12,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
  emphasis?: number;
  lift?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [n, set] = useState(-1);
  return (
    <div style={{ ...surface, paddingBlock: 12 }}>
      <div style={spreadRow}>
        <strong style={{ fontSize: 22 }}>
          4.1 <span style={{ color: orange, fontSize: 15 }}>★★★★☆</span>
        </strong>
        <output style={hint}>
          {n < 0
            ? zh
              ? "共 20 条"
              : "20 reviews"
            : counts[n] + (zh ? " 条" : " reviews") + " · " + counts[n] * 5 + "%"}
        </output>
      </div>
      {counts.map((v, i) => (
        <Action
          key={i}
          onClick={() => set(n === i ? -1 : i)}
          aria-pressed={n === i}
          aria-label={5 - i + (zh ? " 星，" : " stars, ") + v + (zh ? " 条" : " reviews")}
          style={{
            ...spreadRow,
            background: "transparent",
            padding: "0 2px",
            width: "100%",
            minHeight: 26,
            opacity: n < 0 || n === i ? 1 : 0.62,
            transition: `opacity ${ms}ms`,
          }}
        >
          <span>
            {5 - i} <span style={{ color: orange }}>★</span>
          </span>
          <span style={{ flex: 1, background: inset, borderRadius: 12, height: thickness + 4 }}>
            <span
              style={{
                display: "block",
                height: "100%",
                borderRadius: 12,
                background: "light-dark(#e58022,#ffb45a)",
                width: v * 5 + "%",
                transform: `scaleY(${n === i ? 1 + emphasis / (thickness + 4) : 1})`,
                transition: `transform ${ms}ms ${ease}`,
              }}
            />
          </span>
          <span style={{ width: 20, textAlign: "right" }}>{v}</span>
        </Action>
      ))}
      <div
        aria-live="polite"
        style={{
          marginTop: 4,
          overflow: "hidden",
          background: inset,
          borderRadius: 9,
          padding: "6px 10px",
          fontSize: 12,
        }}
      >
        <div
          key={n}
          style={
            {
              animation: ms ? `fc-review ${ms}ms ${ease}` : "none",
              "--travel": lift + "px",
            } as React.CSSProperties
          }
        >
          {n < 0
            ? zh
              ? "选择星级查看评论"
              : "Choose a rating to preview a review"
            : `${5 - n} ★　${reviews[n][zh ? 0 : 1]}`}
        </div>
      </div>
      <style>{"@keyframes fc-review{from{opacity:.2;transform:translateX(var(--travel))}}"}</style>
    </div>
  );
}
