"use client";
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, frame, spring, landscape, useDrag } from "./interaction-tools";

export function EdgeDock({
  zh,
  inset,
  duration,
}: {
  zh: boolean;
  inset: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [right, set] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const span = () => Math.max(0, (ref.current?.clientWidth ?? 260) - 2 * inset - 50);
  const { offset, handlers } = useDrag((x, _, cancel) => {
    if (!cancel) set(Math.abs(x) < 4 ? !right : (right ? span() : 0) + x >= span() / 2);
  });
  return (
    <div ref={ref} style={{ ...frame, background: landscape(5) }}>
      <button
        type="button"
        {...handlers}
        aria-label={zh ? "切换停靠边" : "Switch sides"}
        aria-pressed={right}
        onClick={(e) => {
          if (!e.detail) set(!right);
        }}
        style={{
          ...handlers.style,
          width: 50,
          height: 50,
          borderRadius: "50%",
          position: "absolute",
          left: offset
            ? inset + clamp((right ? span() : 0) + offset.x, 0, span())
            : right
              ? "calc(100% - " + (50 + inset) + "px)"
              : inset,
          transition: offset ? "none" : "left " + ms + "ms " + spring,
          fontSize: 24,
        }}
      >
        {right ? "←" : "→"}
      </button>
    </div>
  );
}
