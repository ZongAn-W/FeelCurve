"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { keycap } from "./interaction-tools";

export function WaveFillButton({
  zh,
  height,
  duration,
}: {
  zh: boolean;
  height: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "液体填充按钮" : "Wave Fill Button";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button
      type="button"
      {...toggle}
      style={{ ...keycap, width: 164, height: 62, overflow: "hidden" }}
    >
      <svg
        viewBox="0 0 164 85"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          transform: open ? "translateY(-4px)" : "translateY(62px)",
          transition: "transform " + ms + "ms ease-in-out",
        }}
      >
        <path
          d={"M0 8 Q41 " + (8 - height) + " 82 8 T164 8 V85 H0Z"}
          fill="#27bca0"
          opacity=".54"
        />
      </svg>
      <span style={{ position: "relative", fontWeight: 700 }}>
        {open ? (zh ? "排空" : "Drain") : zh ? "注满" : "Fill"}
      </span>
    </button>
  );
}
