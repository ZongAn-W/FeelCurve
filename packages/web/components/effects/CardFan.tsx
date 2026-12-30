"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { center, fill, panel, spring } from "./interaction-tools";

export function CardFan({ zh, angle, duration }: { zh: boolean; angle: number; duration: number }) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "扇形扑克牌" : "Card Fan";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button type="button" {...toggle} style={{ ...center, width: "100%", height: 156 }}>
      {["A♠", "K♥", "Q♣", "J♦", "10♠"].map((rank, i) => (
        <span
          key={rank}
          style={{
            ...panel,
            gridArea: "1/1",
            width: 72,
            height: 106,
            transformOrigin: "50% 120%",
            transform: "rotate(" + (i - 2) * (open ? angle : 2) + "deg)",
            transition: "transform " + ms + "ms " + spring,
            borderRadius: 10,
            padding: 7,
            textAlign: "left",
            fontWeight: 700,
            color: i % 2 ? "#e45562" : "inherit",
          }}
        >
          {rank}
          <span style={{ ...fill, ...center, fontSize: 32 }}>{rank.slice(-1)}</span>
        </span>
      ))}
    </button>
  );
}
