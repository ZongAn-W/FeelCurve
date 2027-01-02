"use client";
import { controlSurface } from "./control-surfaces";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { row, frame, play } from "./interaction-tools";

export function FallingLetters({
  zh,
  drop,
  duration,
}: {
  zh: boolean;
  drop: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "文字重力掉落" : "Falling Letters";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  const word = zh ? "一叶知秋" : "Autumn";
  return (
    <button
      type="button"
      {...toggle}
      aria-label={word}
      style={{ ...frame, ...controlSurface, ...row, gap: 2, fontSize: 34, fontWeight: 700 }}
      onClick={(e) => {
        setOpen(!open);
        Array.from(e.currentTarget.children).forEach((n, i) =>
          play(
            n,
            (open ? [1, 0] : [0, 1, 0.75, 1]).map((v) => ({
              transform: "translateY(" + (v - 0.5) * drop + "px)",
              easing: v === 0 ? "ease-in" : "ease-out",
            })),
            ms,
            35 * i,
          ),
        );
      }}
    >
      {Array.from(word).map((c, i) => (
        <span
          key={i}
          aria-hidden
          style={{ transform: "translateY(" + (open ? 0.5 : -0.5) * drop + "px)" }}
        >
          {c}
        </span>
      ))}
    </button>
  );
}
