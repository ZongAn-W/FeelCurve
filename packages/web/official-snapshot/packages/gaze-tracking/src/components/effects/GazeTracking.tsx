"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, center } from "./interaction-tools";
import { Key } from "./control-parts";

export function GazeTracking({
  zh,
  reach,
  duration,
}: {
  zh: boolean;
  reach: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [target, set] = useState<number[] | null>(null);
  return (
    <Key
      aria-label={zh ? "移动视线" : "Move gaze"}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        set([e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]);
      }}
      onPointerLeave={() => set(null)}
      onPointerCancel={() => set(null)}
      onBlur={() => set(null)}
      onClick={() => set(target && target[0] > 0 ? [-100, 0] : [100, 0])}
      style={{
        ...row,
        width: 238,
        height: 144,
        borderRadius: 52,
        background: "linear-gradient(140deg,#8977f4,#5343bf)",
      }}
    >
      {[-1, 1].map((i) => {
        const dx = target ? target[0] - i * 40 : 0,
          dy = target ? target[1] : 0,
          k = Math.min(1, reach / (Math.hypot(dx, dy) || 1));
        return (
          <span
            key={i}
            style={{ ...center, width: 70, height: 78, borderRadius: "50%", background: "#fff9e8" }}
          >
            <span
              style={{
                width: 32,
                height: 36,
                borderRadius: "50%",
                background: "radial-gradient(circle at 67% 27%,white 0 12%,#201b3d 14%)",
                transform: "translate(" + dx * k + "px," + dy * k + "px)",
                transition: "transform " + ms + "ms",
              }}
            />
          </span>
        );
      })}
    </Key>
  );
}
