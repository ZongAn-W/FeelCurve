"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { frame } from "./interaction-tools";

export function LiquidTextMorph({
  zh,
  blur,
  duration,
}: {
  zh: boolean;
  blur: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "文字液态变形" : "Liquid Text Morph";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  const words = zh ? ["潮起", "潮落"] : ["Flow", "Ebb"];
  return (
    <button
      type="button"
      {...toggle}
      aria-label={words[Number(open)]}
      style={{ ...frame, fontSize: 52, fontWeight: 800 }}
    >
      {words.map((w, i) => (
        <span
          key={w}
          aria-hidden
          style={{
            gridArea: "1/1",
            filter: "blur(" + (i === Number(open) ? 0 : blur) + "px)",
            opacity: i === Number(open) ? 1 : 0,
            transition: "opacity " + ms + "ms,filter " + ms + "ms",
          }}
        >
          {w}
        </span>
      ))}
    </button>
  );
}
