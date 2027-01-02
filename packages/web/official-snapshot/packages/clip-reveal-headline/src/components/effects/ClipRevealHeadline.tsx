"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; split: number; lineWidth: number; handleSize: number };

export function ClipRevealHeadline({ zh, split, lineWidth, handleSize }: Props) {
  const reduced = useReducedMotion();
  const phrase = zh ? "动效有手感" : "Design in motion";
  const [ratio, setRatio] = useState(clamp(split, 4, 96));
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ startX: 0, startRatio: split, width: 316, active: false });
  const set = (value: number) => setRatio(clamp(value, 4, 96));
  return (
    <div className="w-full" style={{ containerType: "inline-size" }}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={zh ? "拖动分割标题配色" : "Drag to compare headline colors"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio)}
        className={`relative flex h-[152px] w-full touch-none select-none items-center justify-center overflow-hidden rounded-2xl border border-line bg-[#ffcc89] outline-none ${focusRing}`}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const rect = event.currentTarget.getBoundingClientRect();
          drag.current = { startX: event.clientX, startRatio: ratio, width: rect.width, active: true };
          setDragging(true);
        }}
        onPointerMove={(event) => {
          if (!drag.current.active) return;
          const dx = event.clientX - drag.current.startX;
          set(drag.current.startRatio + (dx / drag.current.width) * 100);
        }}
        onPointerUp={() => {
          drag.current.active = false;
          setDragging(false);
        }}
        onPointerCancel={() => {
          drag.current.active = false;
          setDragging(false);
          set(clamp(split, 4, 96));
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            set(ratio - 5);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            set(ratio + 5);
          } else if (event.key === "Home") {
            event.preventDefault();
            set(clamp(split, 4, 96));
          } else if (event.key === "Escape" && drag.current.active) {
            drag.current.active = false;
            setDragging(false);
            set(clamp(split, 4, 96));
          }
        }}
      >
        <span className="whitespace-nowrap text-[11.5cqw] font-bold tracking-tight text-[#5d2619]" aria-hidden>
          {phrase}
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap text-[11.5cqw] font-bold tracking-tight bg-[#193e45] text-[#abf5bc]"
          style={{ clipPath: `inset(0 0 0 ${ratio}%)`, WebkitClipPath: `inset(0 0 0 ${ratio}%)` }}
        >
          {phrase}
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 z-10 bg-white"
          style={{ left: `${ratio}%`, width: lineWidth, transform: "translateX(-50%)" }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-[78%] z-20 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white bg-white text-sm font-semibold text-black shadow"
          style={{ left: `${ratio}%`, width: handleSize, height: handleSize }}
        >
          ‹›
        </span>
        <span className="sr-only">{phrase}</span>
      </div>
      {dragging && !reduced && <span className="sr-only" />}
    </div>
  );
}
