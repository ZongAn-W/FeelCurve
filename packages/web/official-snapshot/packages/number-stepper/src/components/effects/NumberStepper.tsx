"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, panel, keycap, clamp, play } from "./interaction-tools";

export function NumberStepper({
  zh,
  step,
  duration,
}: {
  zh: boolean;
  step: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, setN] = useState(5);
  const output = useRef<HTMLOutputElement>(null);
  function move(dir: number) {
    setN((v) => clamp(v + dir * step, 0, 99));
    play(
      output.current,
      [
        { transform: "translateY(" + dir * 20 + "px)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      ms,
    );
  }
  return (
    <div style={{ ...panel, ...row, padding: 8 }}>
      <button
        type="button"
        style={keycap}
        disabled={!n}
        aria-label={zh ? "减少" : "Decrease"}
        onClick={() => move(-1)}
      >
        −
      </button>
      <output
        ref={output}
        style={{
          width: 60,
          textAlign: "center",
          fontSize: 25,
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {n}
      </output>
      <button
        type="button"
        style={keycap}
        disabled={n === 99}
        aria-label={zh ? "增加" : "Increase"}
        onClick={() => move(1)}
      >
        +
      </button>
    </div>
  );
}
