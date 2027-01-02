"use client";

import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; radius: number; softness: number; ring: number };

export function CursorInvertText({ zh, radius, softness, ring }: Props) {
  const reduced = useReducedMotion();
  const W = 316;
  const H = 180;
  const [point, setPoint] = useState({ x: W / 2, y: H / 2 });
  const [visible, setVisible] = useState(false);
  const phrase = zh ? "手感可见" : "INVERT";
  const show = (x: number, y: number) => {
    setPoint({ x: clamp(x, 0, W), y: clamp(y, 0, H) });
    setVisible(true);
  };
  return (
    <div className="w-full" style={{ containerType: "inline-size" }}>
      <div
        role="img"
        tabIndex={0}
        aria-label={zh ? "深色封面标题，指针经过会出现反色圆形区域" : "Dark cover headline with an inverting circle around the pointer"}
        className={`relative h-[180px] w-full touch-none overflow-hidden rounded-2xl border border-line isolate bg-[#14133c] outline-none ${focusRing}`}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          show((event.clientX - rect.left) * W / rect.width, event.clientY - rect.top);
        }}
        onPointerEnter={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          show((event.clientX - rect.left) * W / rect.width, event.clientY - rect.top);
        }}
        onPointerLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        onKeyDown={(event) => {
          if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
            event.preventDefault();
            setVisible(true);
            setPoint((old) => ({
              x: clamp(old.x + (event.key === "ArrowLeft" ? -14 : event.key === "ArrowRight" ? 14 : 0), 0, W),
              y: clamp(old.y + (event.key === "ArrowUp" ? -14 : event.key === "ArrowDown" ? 14 : 0), 0, H),
            }));
          }
          if (event.key === "Escape") setVisible(false);
        }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
          <span className="text-[19cqw] font-extrabold tracking-tight text-[#b1f9bc]">{phrase}</span>
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-full"
          style={{
            width: radius * 2,
            height: radius * 2,
            left: `calc(${point.x / W * 100}% - ${radius}px)`,
            top: point.y - radius,
            background: `radial-gradient(circle closest-side, rgba(255,255,255,1) calc(100% - ${softness}px), rgba(255,255,255,0) 100%)`,
            border: `${ring}px solid rgba(255,255,255,.9)`,
            mixBlendMode: "difference",
            opacity: visible ? 1 : 0,
            transition: reduced ? "none" : "opacity 150ms ease",
          }}
        />
      </div>
    </div>
  );
}
