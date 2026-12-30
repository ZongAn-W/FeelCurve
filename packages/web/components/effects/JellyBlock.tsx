"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { keycap, play } from "./interaction-tools";

export function JellyBlock({
  zh,
  squash,
  duration,
}: {
  zh: boolean;
  squash: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "弹性果冻方块" : "Jelly Block";
  const [happy, setHappy] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={happy}
      style={{
        ...keycap,
        width: 92,
        height: 92,
        borderRadius: 26,
        background: "linear-gradient(145deg,#b4a4ff,#6847dc 75%)",
        color: "white",
        boxShadow:
          "inset 3px 4px 9px #ffffff75,inset -3px -8px 10px #35127866,0 12px 22px #7455e54a",
        fontSize: 27,
        fontWeight: 700,
        transformOrigin: "bottom",
      }}
      onClick={(e) => {
        setHappy(!happy);
        const s = squash / 100;
        play(
          e.currentTarget,
          [0, s, -s * 0.55, s * 0.25, 0].map((v) => ({
            transform: "scale(" + (1 + v) + "," + (1 - v) + ")",
          })),
          ms,
        );
      }}
    >
      {happy ? "^‿^" : "•‿•"}
    </button>
  );
}
