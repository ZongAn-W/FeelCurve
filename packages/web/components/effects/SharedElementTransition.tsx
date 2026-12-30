"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { frame, landscape } from "./interaction-tools";

export function SharedElementTransition({
  zh,
  size,
  duration,
}: {
  zh: boolean;
  size: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "共享元素切换" : "Shared Element Transition";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  return (
    <button type="button" {...toggle} style={{ ...frame, justifyItems: "end", paddingRight: 24 }}>
      <span style={{ fontSize: 18 }}>{zh ? "山野" : "Highlands"} ↗</span>
      <span
        style={{
          position: "absolute",
          left: open ? 0 : 12,
          width: open ? "100%" : size,
          height: open ? "100%" : size,
          borderRadius: open ? 0 : 14,
          background: landscape(3),
          transition: "all " + ms + "ms ease-in-out",
        }}
      />
    </button>
  );
}
