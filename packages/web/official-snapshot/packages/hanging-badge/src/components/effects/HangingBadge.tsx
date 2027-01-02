"use client";
import { controlSurface } from "./control-surfaces";
import { useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, panel, accent, clamp, play, useDrag } from "./interaction-tools";

export function HangingBadge({
  zh,
  angle,
  duration,
}: {
  zh: boolean;
  angle: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "悬挂工牌" : "Hanging Badge";
  const badge = useRef<HTMLSpanElement>(null);
  function swing(start: number) {
    play(
      badge.current,
      [1, -0.5, 0.25, -0.125, 0].map((n) => ({ transform: "rotate(" + start * n + "deg)" })),
      ms,
    );
  }
  const { offset, handlers } = useDrag((x, _y, canceled) =>
    swing(canceled ? 0 : clamp(-x / 2, -angle, angle)),
  );
  return (
    <button
      type="button"
      {...handlers}
      style={{ ...handlers.style, ...controlSurface }}
      aria-label={label}
      onClick={(e) => {
        if (!e.detail) swing(angle);
      }}
      onPointerDown={(e) => {
        badge.current?.getAnimations().forEach((a) => a.cancel());
        handlers.onPointerDown(e);
      }}
    >
      <span
        ref={badge}
        style={{
          ...center,
          position: "absolute",
          top: 6,
          transformOrigin: "top",
          transform: "rotate(" + clamp(-(offset?.x ?? 0) / 2, -angle, angle) + "deg)",
        }}
      >
        <span style={{ height: 48, width: 6, background: accent }} />
        <span
          style={{
            ...panel,
            ...center,
            width: 90,
            height: 88,
            fontWeight: 700,
            background: "linear-gradient(135deg,#168c89,#113958)",
            color: "white",
            borderRadius: 9,
          }}
        >
          <span style={{ width: 24, height: 5, background: "#19233a", borderRadius: 4 }} />
          FC · 026<span style={{ fontSize: 11 }}>{zh ? "参会证" : "Attendee"}</span>
        </span>
      </span>
    </button>
  );
}
