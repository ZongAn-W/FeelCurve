"use client";
import { plainSurface as surface, controlWell as inset } from "./control-surfaces";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState } from "react";
import { Switcher, hint, teal, orange, Action, spreadRow, ease } from "./motion-controls";
const rates = [
  [98, 92, 55, 80, 100, 48, 90],
  [76, 51, 65, 91, 78, 100, 56],
];
export function UptimeHistory({
  zh,
  height,
  duration,
  stagger = 30,
  threshold = 80,
}: {
  zh: boolean;
  height: number;
  duration: number;
  stagger?: number;
  threshold?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [n, set] = useState(0),
    [day, pick] = useState(0);
  const data = rates[n],
    low = data[day] < threshold;
  const color = low ? orange : teal;
  return (
    <div style={surface}>
      <Switcher
        borderless
        labels={zh ? ["主机", "网关"] : ["Server", "Gateway"]}
        current={n}
        select={set}
        ms={ms}
        color={teal}
      />
      <div style={{ ...spreadRow, marginBlock: 7 }}>
        <output style={{ fontSize: 21, fontWeight: 700, color }}>
          <span style={hint}>{zh ? "第 " + (day + 1) + " 天" : "Day " + (day + 1)}　</span>
          {data[day]}%
        </output>
        <span style={{ fontSize: 12, color }}>
          {low ? (zh ? "低于阈值" : "Below target") : zh ? "正常" : "Healthy"} · {threshold}%
        </span>
      </div>
      <div style={{ display: "flex", gap: 4, position: "relative" }}>
        {data.map((v, i) => (
          <Action
            key={i}
            onClick={() => pick(i)}
            aria-pressed={i === day}
            aria-label={(zh ? "第 " + (i + 1) + " 天" : "Day " + (i + 1)) + " " + v + "%"}
            style={{
              padding: 0,
              background: "transparent",
              flex: 1,
              flexDirection: "column",
              fontSize: 12,
              gap: 3,
              color: i === day ? "inherit" : "var(--color-muted)",
            }}
          >
            <span
              style={{
                width: "86%",
                height,
                overflow: "hidden",
                borderRadius: 6,
                background: inset,
                display: "flex",
                alignItems: "end",
              }}
            >
              <span
                style={{
                  width: "100%",
                  height: v + "%",
                  background: v < threshold ? orange : teal,
                  opacity: day === i ? 1 : 0.52,
                  borderRadius: 5,
                  transition: `height ${ms}ms ${ease} ${ms ? i * stagger : 0}ms, background ${ms}ms,opacity ${ms / 2}ms`,
                }}
              />
            </span>
            {"0" + (i + 1)}
          </Action>
        ))}
        <span
          aria-hidden
          style={{
            position: "absolute",
            top: height * (1 - threshold / 100),
            width: "100%",
            borderTop: "1px dashed var(--color-ink)",
            opacity: 0.6,
            pointerEvents: "none",
            transition: `top ${ms}ms`,
          }}
        />
        <span
          aria-hidden
          style={{
            position: "absolute",
            height: 3,
            width: "8%",
            bottom: -4,
            left: `calc((100% + 4px) * ${(day + 0.5) / 7} - 2px - 4%)`,
            borderRadius: 6,
            background: color,
            transition: `left ${ms}ms ${ease}`,
          }}
        />
      </div>
    </div>
  );
}
