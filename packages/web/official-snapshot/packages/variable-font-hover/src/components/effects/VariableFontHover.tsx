"use client";

import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, mix } from "./motion-kit";

type Props = { zh: boolean; weight: number; stretch: number; duration: number };

export function VariableFontHover({ zh, weight, stretch, duration }: Props) {
  const reduced = useReducedMotion();
  const word = "FEELCURVE";
  const [focus, setFocus] = useState<number | null>(null);
  return (
    <div
      tabIndex={0}
      style={{ containerType: "inline-size" }}
      aria-label={zh ? "FEELCURVE 可变字体示例，左右方向键移动字重" : "FEELCURVE variable font sample. Use left and right arrows to move the weight"}
      className={`flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl bg-[#ffe063] text-[#302516] px-2 outline-none ${focusRing}`}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const ratio = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        setFocus(ratio * (word.length - 1));
      }}
      onPointerLeave={() => setFocus(null)}
      onBlur={() => setFocus(null)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          setFocus((value) => clamp((value ?? 0) + (event.key === "ArrowRight" ? 1 : -1), 0, word.length - 1));
        }
        if (event.key === "Escape") setFocus(null);
      }}
    >
      <span className="whitespace-nowrap text-[15cqw] leading-none tracking-tight" aria-hidden>
        {word.split("").map((letter, index) => {
          const factor = focus === null ? 0 : Math.max(0, 1 - Math.abs(index - focus) / 1.8);
          return (
            <span key={index} className="inline-block" style={{ width: "0.67em", textAlign: "center", verticalAlign: "middle" }}>
              <span
                className="inline-block"
                style={{
                  fontWeight: Math.round(mix(400, weight, factor)),
                  WebkitTextStroke: `${factor * Math.max(0, weight - 400) / 190}px currentColor`,
                  transform: `scale(${mix(1, stretch / 100, factor)}, ${1.4 + factor * .48})`,
                  transition: `-webkit-text-stroke-width ${reduced ? 0 : duration}ms ease, font-weight ${reduced ? 0 : duration}ms ease, transform ${reduced ? 0 : duration}ms ease`,
                }}
              >
                {letter}
              </span>
            </span>
          );
        })}
      </span>
    </div>
  );
}
