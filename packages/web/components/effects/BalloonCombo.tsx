"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { spring } from "./interaction-tools";
import { Key, colors } from "./control-parts";

export function BalloonCombo({
  zh,
  spread,
  duration,
}: {
  zh: boolean;
  spread: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [count, set] = useState(0);
  return (
    <Key
      onClick={() => set(count === 3 ? 1 : count + 1)}
      aria-label={(zh ? "充气 " : "Inflate ") + count + "/3"}
      style={{ width: 164, height: 166, overflow: "hidden" }}
    >
      <span
        style={{
          position: "absolute",
          top: 36,
          width: 62,
          height: 74,
          background: "radial-gradient(circle at 33% 29%,#ffc9dd,#fb5989 36%,#b11a53)",
          borderRadius: "50% 50% 48% 48%",
          transform: "scale(" + (count === 3 ? 0 : 0.8 + count * 0.26) + ")",
          transition: "transform " + ms + "ms " + spring,
        }}
      />
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            top: 68,
            width: 6,
            height: 14,
            background: colors[i % 4],
            transform:
              "rotate(" + (i * 360) / 14 + "deg) translateY(" + (count === 3 ? spread : 0) + "px)",
            opacity: count === 3 ? 1 : 0,
            transition: "all " + ms + "ms",
          }}
        />
      ))}
      <output style={{ position: "absolute", bottom: 6 }}>{count} / 3</output>
    </Key>
  );
}
