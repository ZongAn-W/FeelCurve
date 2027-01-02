"use client";
import { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { frame, landscape, play } from "./interaction-tools";

export function ImageTrail({
  zh,
  spacing,
  duration,
  count = 8,
  size = 4,
  rotation = 18,
}: {
  zh: boolean;
  count?: number;
  size?: number;
  rotation?: number;
  spacing: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "鼠标图片拖尾" : "Image Trail";
  const last = useRef<{ x: number; y: number } | null>(null);
  const seq = useRef(0);
  const [trail, setTrail] = useState<{ id: number; x: number; y: number }[]>([]);
  const [cover, setCover] = useState(0);
  function stamp(x: number, y: number) {
    if (last.current && Math.hypot(x - last.current.x, y - last.current.y) < spacing) return;
    last.current = { x, y };
    const id = ++seq.current;
    setCover(id % 3);
    if (ms) setTrail((prev) => [...prev.slice(1 - count), { x, y, id }]);
  }
  useEffect(() => {
    if (!trail.length) return;
    const timer = setTimeout(() => setTrail([]), ms);
    return () => clearTimeout(timer);
  }, [trail, ms]);
  return (
    <button
      type="button"
      aria-label={label}
      style={{ ...frame, touchAction: "pan-y" }}
      onPointerLeave={() => (last.current = null)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        if (ms) stamp(e.clientX - r.left, e.clientY - r.top);
      }}
      onClick={(e) => {
        last.current = null;
        stamp(e.currentTarget.clientWidth / 2, 78);
      }}
    >
      <span
        style={{ width: 106, height: 80, background: landscape(cover + 3), borderRadius: 10 }}
      />
      {trail.map((t) => (
        <span
          key={t.id}
          ref={(node) => {
            if (node && !node.dataset.played) {
              node.dataset.played = "1";
              play(
                node,
                [
                  { opacity: 1, scale: "1" },
                  { opacity: 0, scale: "0.3" },
                ],
                ms,
              );
              node.style.opacity = "0";
            }
          }}
          style={{
            position: "absolute",
            width: size * 18,
            height: size * 14,
            left: t.x - size * 9,
            top: t.y - size * 7,
            background: landscape((t.id % 3) + 3),
            rotate: ((t.id % 5) - 2) * rotation / 2 + "deg",
            borderRadius: 6,
            pointerEvents: "none",
          }}
        />
      ))}
    </button>
  );
}
