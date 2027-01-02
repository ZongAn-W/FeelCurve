"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { keycap, accent, play } from "./interaction-tools";

export function ClickRipple({
  zh,
  size,
  duration,
}: {
  zh: boolean;
  size: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const ripple = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  return (
    <button
      type="button"
      style={{
        ...keycap,
        background: "light-dark(#242239, #e1ddff)",
        color: "light-dark(#fff, #27233e)",
        border: 0,
        borderRadius: 20,
        boxShadow: "none",
        fontSize: 17,
        width: 188,
        height: 62,
        overflow: "hidden",
        fontWeight: 600,
      }}
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const n = ripple.current!;
        n.style.left = (e.detail ? e.clientX - box.left : box.width / 2) - size / 2 + "px";
        n.style.top = (e.detail ? e.clientY - box.top : box.height / 2) - size / 2 + "px";
        play(
          n,
          [
            { scale: "0", opacity: 0.65 },
            { scale: "1", opacity: 0 },
          ],
          ms,
        );
        setCount((c) => c + 1);
      }}
    >
      <span
        ref={ripple}
        style={{
          position: "absolute",
          background: accent,
          width: size,
          height: size,
          borderRadius: "50%",
          opacity: 0,
          pointerEvents: "none",
        }}
      />
      {zh ? "点按" : "Tap"} · {count}
    </button>
  );
}
