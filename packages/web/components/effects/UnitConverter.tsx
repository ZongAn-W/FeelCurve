"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { play, row } from "./interaction-tools";
import { box, field } from "./control-parts";

export function UnitConverter({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [values, set] = useState(["2.54", "1"]);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  return (
    <div style={box}>
      {(zh ? ["厘米", "英寸"] : ["cm", "in"]).map((v, i) => (
        <label key={i} style={row}>
          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="number"
            step="any"
            style={{ ...field, width: 128 }}
            value={values[i]}
            onChange={(e) => {
              const a = e.target.value,
                b = a === "" ? "" : String(Number((i ? +a * 2.54 : +a / 2.54).toFixed(4)));
              set(i ? [b, a] : [a, b]);
              play(
                refs.current[1 - i],
                [
                  { transform: "translateY(" + lift + "px)", opacity: 0.5 },
                  { transform: "none", opacity: 1 },
                ],
                ms,
              );
            }}
          />
          <span style={{ width: 42 }}>{v}</span>
        </label>
      ))}
    </div>
  );
}
