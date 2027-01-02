"use client";

// Interaction inspired by 夏夏的AI灵感 · 三色推子 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-rgb.js
import { useState, type ReactElement } from "react";
import { ColorCode } from "./ColorCode";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function rgbRamp(values: number[], channel: number) {
  const end = (limit: number) => rgbHex(values.map((v, i) => (i === channel ? limit : v)));
  return `linear-gradient(to right in srgb, ${end(0)}, ${end(255)})`;
}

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
  compact?: boolean;
  step: number;
  duration: number;
  zh: boolean;
  value: number[];
  onChange: (rgb: number[]) => void;
};
export function RgbMixer({ zh, compact, step, duration, value, onChange }: Props): ReactElement {
  const ms = useReducedMotion() ? 0 : duration;

  const [dragging, setDragging] = useState(false);
  const hex = rgbHex(value);
  function change(channel: number, amount: number) {
    const next = Math.max(0, Math.min(255, amount));
    if (next !== value[channel]) onChange(value.map((v, i) => (i === channel ? next : v)));
  }
  return (
    <div
      className="w-full rounded-[22px] border border-line bg-surface shadow-lg"
      style={{ padding: compact ? 12 : 20 }}
    >
      <div className="mb-2 flex items-center gap-3">
        <div
          aria-hidden
          className="flex flex-1 overflow-hidden rounded-xl"
          style={{
            height: compact ? 40 : 72,
            backgroundColor: hex,
            boxShadow: "inset 0 0 0 1px #90909044",
          }}
        >
          {[0.5, 0.25, 0, 0, -0.25, -0.5].map((shade, i) => (
            <span
              key={i}
              className="h-full flex-1"
              style={{
                transition: dragging || !shade ? "none" : "background-color " + ms + "ms",
                backgroundColor:
                  shade === 0
                    ? hex
                    : "color-mix(in srgb, " +
                      hex +
                      ", " +
                      (shade > 0 ? "white" : "black") +
                      " " +
                      Math.abs(shade) * 100 +
                      "%)",
              }}
            />
          ))}
        </div>
        <ColorCode key={hex} zh={zh} hex={hex} />
      </div>
      <style>{`
        input[type="range"].fc-rgb-channel::-webkit-slider-runnable-track {
          background: var(--channel-ramp); height: 12px; border-radius: 6px;
        }
        input[type="range"].fc-rgb-channel::-webkit-slider-thumb {
          background:var(--mix);width:19px;height:19px;margin-top:-3.5px;border:3px solid white;
          box-shadow:0 1px 5px #1011228c,0 0 0 1px #40405644;transition:none;
        }
        input[type="range"].fc-rgb-channel::-moz-range-track { background: var(--channel-ramp); height: 12px; border-radius:6px }
        input[type="range"].fc-rgb-channel::-moz-range-progress { background: transparent }
        input[type="range"].fc-rgb-channel::-moz-range-thumb {background:var(--mix);border:3px solid white;box-shadow:0 1px 5px #1011228c}
      `}</style>
      {(zh ? ["红", "绿", "蓝"] : ["Red", "Green", "Blue"]).map((label, i) => (
        <label
          key={i}
          className="flex items-center gap-2 font-mono text-xs font-semibold"
          style={{ height: compact ? 36 : 44 }}
        >
          <span className="w-4">{"RGB"[i]}</span>
          <input
            type="range"
            aria-label={label}
            min="0"
            max="255"
            step={1}
            value={value[i]}
            className="fc-rgb-channel min-w-0 flex-1 cursor-pointer touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-2"
            style={
              {
                "--mix": hex,
                "--accent": ["#e64b56", "#10aa76", "#427aff"][i],
                "--channel-ramp": rgbRamp(value, i),
                "--border-strong": "var(--color-surface-3)",
                "--surface": "var(--color-surface)",
              } as React.CSSProperties
            }
            onPointerDown={(event) => {
              if (event.button === 0 && event.isPrimary) setDragging(true);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            onLostPointerCapture={() => setDragging(false)}
            onBlur={() => setDragging(false)}
            onChange={(event) => change(i, event.currentTarget.valueAsNumber)}
            onKeyDown={(event) => {
              const key = event.key;
              if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(key)) return;
              event.preventDefault();
              setDragging(false);
              change(i, value[i] + (key === "ArrowUp" || key === "ArrowRight" ? step : -step));
            }}
          />
          <span className="w-7 text-right">{value[i]}</span>
        </label>
      ))}
    </div>
  );
}
