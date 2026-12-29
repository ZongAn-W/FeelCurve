"use client";

// Interaction inspired by 夏夏的AI灵感 · 三色推子 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-rgb.js
import type { ReactElement } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export function rgbHex(values: number[]) {
  return (
    "#" +
    values
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}
type Props = {
  step: number;
  duration: number;
  zh: boolean;
  value: number[];
  onChange: (rgb: number[]) => void;
};
export function RgbMixer({ zh, step, duration, value, onChange }: Props): ReactElement {
  const ms = useReducedMotion() ? 0 : duration;

  const hex = rgbHex(value);
  return (
    <div className="w-full rounded-3xl border border-line bg-surface p-4 shadow-lg">
      <div className="mb-2 flex items-center gap-3">
        <div
          className="h-11 flex-1 rounded-xl"
          style={{ backgroundColor: hex, transition: "background-color " + ms + "ms" }}
        />
        <output className="font-mono font-semibold">{hex}</output>
      </div>
      {(zh ? ["红", "绿", "蓝"] : ["Red", "Green", "Blue"]).map((label, i) => (
        <label key={i} className="flex h-9 items-center gap-2 font-mono text-xs">
          <span className="w-4">{"RGB"[i]}</span>
          <input
            type="range"
            aria-label={label}
            min="0"
            max="255"
            step={1}
            value={value[i]}
            className="min-w-0 flex-1 cursor-pointer"
            style={
              {
                "--accent": ["#e64b56", "#10aa76", "#427aff"][i],
                "--fill": (value[i] / 255) * 100 + "%",
                "--border-strong": "var(--color-surface-3)",
                "--surface": "var(--color-surface)",
              } as React.CSSProperties
            }
            onChange={(e) => onChange(value.map((v, j) => (i === j ? +e.target.value : v)))}
            onKeyDown={(e) => {
              if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
              e.preventDefault();
              onChange(
                value.map((v, j) =>
                  i === j
                    ? Math.min(
                        255,
                        Math.max(0, v + (["ArrowUp", "ArrowRight"].includes(e.key) ? step : -step)),
                      )
                    : v,
                ),
              );
            }}
          />
          <span className="w-7 text-right">{value[i]}</span>
        </label>
      ))}
    </div>
  );
}
