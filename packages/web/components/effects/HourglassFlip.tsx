"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { accent, spring } from "./interaction-tools";
import { Key, tint } from "./control-parts";

export function HourglassFlip({
  zh,
  thickness,
  duration,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [turn, set] = useState(0);
  return (
    <Key
      aria-label={zh ? "翻转沙漏" : "Flip hourglass"}
      aria-pressed={!!(turn % 2)}
      onClick={() => set(turn + 1)}
      style={{ width: 136, height: 152 }}
    >
      <svg
        width={84}
        height={112}
        viewBox="0 0 84 112"
        style={{
          transform: "rotate(" + turn * 180 + "deg)",
          transition: "transform " + ms + "ms " + spring,
        }}
      >
        <path
          d="M8 6 Q8 40 41 56 Q8 72 8 106 H76 Q76 72 43 56 Q76 40 76 6Z"
          fill={tint}
          stroke="currentColor"
          strokeWidth={thickness}
        />
        {[0, 1].map((i) => (
          <g key={i} transform={i ? "rotate(180 42 56)" : ""}>
            <path
              d="M18 100 Q42 52 66 100Z"
              fill="#e69634"
              style={{
                transformOrigin: "42px 100px",
                transform: "scaleY(" + (turn % 2 === i ? 1 : 0) + ")",
                transition: "transform " + ms + "ms " + ms + "ms",
              }}
            />
          </g>
        ))}
        <path d="M4 6H80M4 106H80" stroke={accent} strokeWidth="9" strokeLinecap="round" />
      </svg>
    </Key>
  );
}
