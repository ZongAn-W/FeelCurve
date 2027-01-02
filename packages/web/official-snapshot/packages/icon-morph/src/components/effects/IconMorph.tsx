"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { keycap, accent, spring } from "./interaction-tools";

export function IconMorph({
  zh,
  angle,
  duration,
}: {
  zh: boolean;
  angle: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "图标形态切换" : "Icon Morph";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button
      type="button"
      {...toggle}
      style={{
        ...keycap,
        ...controlSurface,
        width: 76,
        height: 76,
        borderRadius: 22,
        color: "light-dark(#09090b,#f5f5f3)",
      }}
    >
      {[-1, 0, 1].map((i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            width: 30,
            height: 3,
            borderRadius: 3,
            background: open ? accent : "currentColor",
            opacity: open && !i ? 0 : 1,
            transform:
              "translateY(" + (open ? 0 : i * 9) + "px) rotate(" + (open ? angle * i : 0) + "deg)",
            transition: "transform " + ms + "ms " + spring + ", opacity " + ms + "ms",
          }}
        />
      ))}
    </button>
  );
}
