"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { accent, spring, clamp, useDrag } from "./interaction-tools";

export function BubbleCollisions({
  zh,
  radius,
  duration,
}: {
  zh: boolean;
  radius: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "物理碰撞气泡" : "Bubble Collisions";
  const [side, setSide] = useState(0);
  const { offset, handlers } = useDrag(() => setSide(0), true);
  const x = clamp(offset?.x ?? side, -48, 48),
    y = clamp(offset?.y ?? 0, -14, 14);
  const points = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3;
    return { x: Math.cos(a) * radius * 2.1, y: Math.sin(a) * radius * 2.1 };
  });
  for (let pass = 0; pass < 10; pass++) {
    for (const [i, p] of points.entries()) {
      for (const q of [{ x, y, fixed: true }, ...points.slice(0, i)]) {
        const dx = p.x - q.x,
          dy = p.y - q.y,
          dist = Math.hypot(dx, dy);
        const overlap = 2 * radius - dist;
        if (overlap <= 0) continue;
        const a = dist ? Math.atan2(dy, dx) : (i * Math.PI) / 3;
        const delta = overlap * ("fixed" in q ? 1 : 0.5);
        p.x += delta * Math.cos(a);
        p.y += delta * Math.sin(a);
        if (!("fixed" in q)) {
          q.x -= delta * Math.cos(a);
          q.y -= delta * Math.sin(a);
        }
      }
      p.x = clamp(p.x, -116 + radius, 116 - radius);
      p.y = clamp(p.y, -76 + radius, 76 - radius);
    }
  }
  return (
    <button
      type="button"
      {...handlers}
      aria-label={label}
      onClick={(e) => {
        if (!e.detail) setSide(side === 0 ? 42 : side > 0 ? -42 : 0);
      }}
    >
      {[...points, { x, y }].map((p, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            width: radius * 2,
            height: radius * 2,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 30% 25%,#ffffffc4,transparent 26%)," +
              (i === 6 ? accent : "hsl(" + (160 + i * 26) + " 66% 63%)"),
            transform: "translate(" + p.x + "px," + p.y + "px)",
            transition: offset ? "none" : "transform " + ms + "ms " + spring,
          }}
        />
      ))}
    </button>
  );
}
