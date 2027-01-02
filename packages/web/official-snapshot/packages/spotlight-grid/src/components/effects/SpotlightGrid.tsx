"use client";

import { useEffect, useRef, useState } from "react";
import { focusRing } from "./motion-kit";

type Props = { zh: boolean; cell: number; radius: number; intensity: number };

export function SpotlightGrid({ zh, cell, radius, intensity }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 316, h: 200 });
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const measure = () => setSize({ w: node.clientWidth, h: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const cols = Math.floor(size.w / cell);
  const rows = Math.floor(size.h / cell);
  const dots = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = (col + 0.5) * (size.w / cols);
      const y = (row + 0.5) * (size.h / rows);
      const dist = point ? Math.hypot(x - point.x, y - point.y) : radius;
      const glow = point ? Math.max(0, 1 - dist / radius) * intensity : 0;
      dots.push(
        <span
          key={`${row}-${col}`}
          className="absolute rounded-full"
          style={{
            left: x, top: y, width: 6, height: 6,
            transform: `translate(-50%, -50%) scale(${1 + glow * 2.5})`,
            background: `hsl(${168 + x / size.w * 110} 98% ${65 + glow * 25}%)`,
            opacity: .44 + glow,
            boxShadow: glow > .05 ? `0 0 8px hsl(${168 + x / size.w * 110} 98% 67% / ${glow})` : "none",
            transition: "opacity 210ms ease, transform 160ms, box-shadow 150ms",
          }}
        />,
      );
    }
  }
  return (
    <div
      ref={stage}
      tabIndex={0}
      role="img"
      aria-label={zh ? `点阵聚光灯，半径 ${radius} 像素` : `Dot grid spotlight with radius ${radius} pixels`}
      className={`relative h-[200px] w-full overflow-hidden rounded-2xl border border-line bg-[#0b1429] outline-none ${focusRing}`}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPoint({ x: (event.clientX - rect.left) * size.w / rect.width, y: (event.clientY - rect.top) * size.h / rect.height });
      }}
      onPointerLeave={() => setPoint(null)}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Escape"].includes(event.key)) return;
        event.preventDefault();
        setPoint((current) => {
          if (event.key === "Escape") return { x: size.w / 2, y: size.h / 2 };
          const base = current ?? { x: size.w / 2, y: size.h / 2 };
          return {
            x: base.x + (event.key === "ArrowLeft" ? -cell : event.key === "ArrowRight" ? cell : 0),
            y: base.y + (event.key === "ArrowUp" ? -cell : event.key === "ArrowDown" ? cell : 0),
          };
        });
      }}
    >
      {dots}
    </div>
  );
}
