"use client";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState, useRef } from "react";
import { Switcher, teal, blue, orange, Stroke, ease } from "./motion-controls";
import { plainSurface } from "./control-surfaces";
import { play } from "./interaction-tools";

const stageColors = [blue, orange, teal];

export function StatusBadges({
  zh,
  size,
  duration,
  lift = 6,
  spread = 10,
}: {
  zh: boolean;
  size: number;
  duration: number;
  lift?: number;
  spread?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [n, set] = useState(0);
  const marker = useRef<HTMLSpanElement>(null);
  const color = stageColors[n];
  const icons = [
    "M5 15 16 4l4 4-11 11-5 1zM14 6l4 4",
    "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 7v5l3 2",
    "M5 12l5 5L20 7",
  ];
  return (
    <div style={plainSurface}>
      <Switcher
        borderless
        labels={zh ? ["草拟", "送审", "通过"] : ["Draft", "Review", "Ready"]}
        current={n}
        select={(next) => {
          if (next === n) return;
          set(next);
          play(
            marker.current,
            [
              { transform: "translateY(0)" },
              {
                transform: `translateY(-${lift}px)`,
                boxShadow: `0 0 ${spread * 2}px ${spread / 2}px color-mix(in srgb, ${stageColors[next]} 28%, transparent)`,
              },
              { transform: "translateY(0)" },
            ],
            ms,
          );
        }}
        color={color}
        ms={ms}
      />
      <div
        style={{
          position: "relative",
          margin: "21px 16% 12px",
          height: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          aria-hidden
          style={{ position: "absolute", inset: "15px 0", background: "var(--color-line)" }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: "15px 0",
            background: color,
            transformOrigin: "left",
            transform: `scaleX(${n / 2})`,
            transition: `transform ${ms}ms ${ease}, background ${ms}ms`,
          }}
        />
        {icons.map((d, i) => (
          <span
            key={i}
            aria-hidden
            style={{
              position: "absolute",
              left: i * 50 + "%",
              transform: "translateX(-50%)",
              borderRadius: 99,
              width: 7,
              height: 7,
              background: i <= n ? color : "var(--color-muted)",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: n * 50 + "%",
            transform: "translateX(-50%)",
            transition: `left ${ms}ms ${ease}`,
          }}
        >
          <span
            ref={marker}
            style={{
              display: "grid",
              placeItems: "center",
              width: size + 16,
              height: size + 16,
              borderRadius: "50%",
              color: "var(--demo-panel,#20242e)",
              background: color,
              boxShadow: `0 0 ${spread}px color-mix(in srgb, ${color} 22%, transparent)`,
            }}
          >
            <Stroke d={icons[n]} size={size + 5} />
          </span>
        </div>
      </div>
      <output style={{ display: "block", textAlign: "center", fontWeight: 650, color }}>
        {
          (zh
            ? ["补齐内容", "请复核", "可以发布"]
            : ["Complete the draft", "Review the changes", "Ready to publish"])[n]
        }
      </output>
    </div>
  );
}
