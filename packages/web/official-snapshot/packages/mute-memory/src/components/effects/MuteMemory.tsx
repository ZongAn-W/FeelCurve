"use client";
import { plainSurface as surface, controlWell as inset } from "./control-surfaces";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState } from "react";
import { hint, spreadRow, Action, ease, teal } from "./motion-controls";
export function MuteMemory({
  zh,
  thickness,
  duration,
  stagger = 40,
  amplitude = 24,
  memory = 45,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
  stagger?: number;
  amplitude?: number;
  memory?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [v, set] = useState(60),
    [muted, silence] = useState(false);
  const level = muted ? 0 : v;
  return (
    <div style={{ ...surface, padding: 16 }}>
      <div style={spreadRow}>
        <svg
          width="50"
          height="44"
          viewBox="0 0 50 44"
          fill="none"
          stroke={teal}
          strokeLinecap="round"
          strokeWidth={thickness}
          aria-hidden
        >
          <path fill={teal} stroke="none" d="M2 16h8l12-10v32L10 28H2z" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${27 + i * 6} ${16 - 4 * i}q${6 + 2 * i} ${6 + 4 * i} 0 ${12 + 8 * i}`}
              style={{
                opacity: level > i * 33 ? 1 : 0,
                transition: `opacity ${ms}ms ${ms ? (level ? i : 2 - i) * stagger : 0}ms`,
              }}
            />
          ))}
          <path
            d="M30 16l12 12m0-12L30 28"
            style={{ opacity: level ? 0 : 1, transition: `opacity ${ms}ms` }}
          />
        </svg>
        <output style={{ fontSize: 26, fontWeight: 700 }}>{level}%</output>
        <Action
          style={{ color: teal, background: "light-dark(#def4e8, #203b31)", marginLeft: "auto" }}
          aria-pressed={muted}
          onClick={() => silence(!muted)}
        >
          {muted ? (zh ? "恢复" : "Restore") : zh ? "静音" : "Mute"}
        </Action>
      </div>
      <div
        aria-hidden
        style={{ height: 46, display: "flex", gap: 3, alignItems: "center", marginTop: 4 }}
      >
        {Array.from({ length: 32 }, (_, i) => {
          const x = (i + 0.5) / 32;
          const h = 4 + amplitude * Math.abs(Math.sin(i * 0.45) * Math.cos(i * 0.21));
          return (
            <span
              key={i}
              style={{
                flex: 1,
                height: h,
                borderRadius: 6,
                background: x <= v / 100 ? teal : "var(--color-muted)",
                opacity: x <= v / 100 ? (muted ? memory / 100 : 1) : 0.28,
                transform: `scaleY(${muted ? 0.28 : 1})`,
                transition: `transform ${ms}ms ${ease} ${ms ? Math.round(x * 2 * stagger) : 0}ms,opacity ${ms / 2}ms`,
              }}
            />
          );
        })}
      </div>
      <div style={{ position: "relative", height: 32, display: "flex", alignItems: "center" }}>
        <span
          aria-hidden
          style={{ position: "absolute", inset: "13px 8px", borderRadius: 6, background: inset }}
        >
          <span
            style={{
              display: "block",
              width: v + "%",
              height: "100%",
              borderRadius: 6,
              background: teal,
              opacity: muted ? memory / 100 : 1,
              transition: `opacity ${ms}ms`,
            }}
          />
          <span
            style={{
              position: "absolute",
              top: -4,
              left: v + "%",
              width: 14,
              height: 14,
              borderRadius: 12,
              transform: "translateX(-50%)",
              border: "2px solid " + teal,
              background: muted ? surface.backgroundColor : teal,
            }}
          />
        </span>
        <input
          aria-label={zh ? "音量" : "Volume"}
          aria-valuetext={muted ? (zh ? "静音，恢复到 " : "Muted, restore to ") + v + "%" : v + "%"}
          type="range"
          min="0"
          max="100"
          value={v}
          onChange={(e) => {
            silence(false);
            set(+e.target.value);
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <style>
          {
            '[data-demo="mute-memory"] div:has(> input:focus-visible){outline:2px solid currentColor;border-radius:9px}'
          }
        </style>
      </div>
      <div style={{ ...hint, ...spreadRow }}>
        <span>0</span>
        <span style={{ color: teal }}>
          {muted ? (zh ? "恢复到 " : "Restore to ") + v + "%" : zh ? "音量" : "Volume"}
        </span>
        <span>100</span>
      </div>
    </div>
  );
}
