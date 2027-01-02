"use client";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useState, useRef, useEffect } from "react";
import { play } from "./interaction-tools";
import { spreadRow, hint, Stroke, teal, inset, ease } from "./motion-controls";
import { plainSurface } from "./control-surfaces";
export function UnitConverter({
  zh,
  lift,
  duration,
  pause = 240,
  precision = 4,
}: {
  zh: boolean;
  lift: number;
  duration: number;
  pause?: number;
  precision?: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;

  const [entry, set] = useState({ source: 0, raw: "2.54", edited: false });
  const { source, raw } = entry;
  const refs = useRef<(HTMLLabelElement | null)[]>([]);
  const number = Number(raw) * (source ? 2.54 : 1 / 2.54);
  const result =
    raw === "" || !Number.isFinite(number) ? "" : String(Number(number.toFixed(precision)));
  useEffect(() => {
    if (!entry.edited || !ms || !result) return;
    const target = refs.current[1 - source];
    const timer = setTimeout(
      () =>
        play(
          target,
          [
            { transform: "none" },
            { transform: `translateY(-${lift}px)`, offset: 0.38 },
            { transform: "none" },
          ],
          ms,
        ),
      pause,
    );
    return () => {
      clearTimeout(timer);
      target?.getAnimations().forEach((a) => a.cancel());
    };
  }, [entry, source, result, lift, ms, pause]);
  return (
    <div style={plainSurface}>
      <div style={{ ...spreadRow, ...hint, marginBottom: 12 }}>
        <span>{zh ? "长度" : "Length"}</span>
        <span>1 in = 2.54 cm</span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 22px 1fr",
          alignItems: "center",
          gap: 6,
        }}
      >
        {["cm", "in"].map((unit, i) => (
          <label
            key={unit}
            ref={(el) => {
              refs.current[i] = el;
            }}
            style={{
              gridRow: 1,
              gridColumn: i ? 3 : 1,
              minWidth: 0,
              padding: 10,
              borderRadius: 12,
              background: i === source ? inset : "light-dark(#def4ee, #1a3d39)",
              color: i === source ? "inherit" : teal,
              transition: `background ${ms}ms`,
            }}
          >
            <span style={{ ...hint, display: "block", color: i === source ? hint.color : teal }}>
              {(zh ? ["厘米", "英寸"] : ["Centimeters", "Inches"])[i]}
            </span>
            <input
              aria-label={unit}
              inputMode="decimal"
              type="number"
              step="any"
              value={i === source ? raw : result}
              onChange={(e) => set({ source: i, raw: e.target.value, edited: true })}
              className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              style={{ width: "100%", fontSize: 20, fontWeight: 700, marginTop: 5 }}
            />
          </label>
        ))}
        <div
          style={{
            gridColumn: 2,
            gridRow: 1,
            color: teal,
            transform: `rotate(${source * 180}deg)`,
            transition: `transform ${ms}ms ${ease}`,
          }}
        >
          <Stroke d="M3 12h18m-7-7 7 7-7 7" size={22} />
        </div>
      </div>
      <div
        aria-hidden
        style={{
          position: "relative",
          height: 18,
          marginTop: 16,
          background:
            "repeating-linear-gradient(90deg,var(--color-muted) 0 1px,transparent 1px 4%) bottom/100% 6px no-repeat,repeating-linear-gradient(90deg,var(--color-muted) 0 1px,transparent 1px 20%) bottom/100% 12px no-repeat",
        }}
      >
        <span
          style={{
            position: "absolute",
            height: 18,
            width: 3,
            borderRadius: 4,
            left: `${Math.min(100, Math.max(0, ((source ? number : +raw) * 100) / 30))}%`,
            opacity: result ? 1 : 0,
            background: teal,
            transition: `left ${ms}ms ${ease}`,
          }}
        />
      </div>
      <div style={{ ...spreadRow, ...hint, marginTop: 3 }}>
        <span>0</span>
        <span>15</span>
        <span>30 cm</span>
      </div>
    </div>
  );
}
