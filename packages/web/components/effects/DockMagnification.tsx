"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { DOCK, DOCK_GAP } from "@/content/effects/dock-magnification/constants";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// Cursor position is relative to the center of the resting row. Using the
// animated bounds to drive magnification would feed each frame into the next.
export function dockLayout(
  count: number,
  cursor: number | null,
  width: number,
  { size, radius, magnification }: Pick<typeof DOCK, "size" | "radius" | "magnification">,
) {
  const sizes = Array.from({ length: count }, (_, i) => {
    const center = (i - (count - 1) / 2) * (size + DOCK_GAP);
    const distance = cursor === null ? radius : Math.abs(cursor - center);
    const weight = (1 + Math.cos(Math.PI * Math.min(1, distance / radius))) / 2;
    return size * (1 + (magnification - 1) * weight);
  });
  const span = sizes.reduce((sum, value) => sum + value, 0) + DOCK_GAP * (count - 1);
  const fit = Math.min(1, width / span);
  let left = -span / 2;
  return sizes.map((value) => {
    const x = (left + value / 2) * fit;
    left += value + DOCK_GAP;
    return { x, scale: (value / size) * fit };
  });
}

type DockProps = Partial<typeof DOCK> & {
  label: string;
  items: { label: string; icon: ReactNode }[];
  selected: number;
  onSelect: (index: number) => void;
};

export function DockMagnification({
  label,
  items,
  selected,
  onSelect,
  size = DOCK.size,
  magnification = DOCK.magnification,
  radius = DOCK.radius,
  stiffness = DOCK.stiffness,
  damping = DOCK.damping,
}: DockProps) {
  const reduced = useReducedMotion();
  const area = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [cursor, setCursor] = useState<number | null>(null);
  const span = items.length * (size + DOCK_GAP) - DOCK_GAP;
  const available = width || span;
  const layout = dockLayout(items.length, reduced ? null : cursor, available, {
    size,
    radius,
    magnification,
  });

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (reduced || !event.isPrimary) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const local = (event.clientX - rect.left) / rect.width - 0.5;
    const limit = (span - size) / 2;
    setCursor(Math.max(-limit, Math.min(limit, local * Math.max(span, available))));
  }

  return (
    <div
      ref={area}
      data-demo="dock-magnification"
      role="group"
      aria-label={label}
      className="relative mx-auto w-full touch-pan-y select-none"
      style={{ maxWidth: span + size * (magnification - 1) * 3, height: size + 32 }}
      onPointerMove={follow}
      onPointerDown={follow}
      onPointerLeave={() => setCursor(null)}
      onPointerCancel={() => setCursor(null)}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") setCursor(null);
      }}
      onBlur={() => setCursor(null)}
    >
      <span
        aria-hidden
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-[22px] border border-line bg-surface shadow-lg"
        style={{ width: `min(100%, ${span + 24}px)` }}
      />
      {items.map(({ label: title, icon }, index) => (
        <motion.button
          key={index}
          aria-label={title}
          aria-pressed={selected === index}
          type="button"
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) {
              setCursor((index - (items.length - 1) / 2) * (size + DOCK_GAP));
            }
          }}
          onClick={() => onSelect(index)}
          initial={false}
          animate={layout[index]}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness, damping }}
          className="absolute bottom-5 left-1/2 cursor-pointer rounded-[26%] outline-offset-2 focus-visible:outline-2"
          style={{ width: size, height: size, marginLeft: -size / 2, originY: 1 }}
        >
          <span aria-hidden className="pointer-events-none block h-full w-full">
            {icon}
          </span>
          {selected === index && (
            <span
              aria-hidden
              className="absolute top-[calc(100%+5px)] left-1/2 size-1 -translate-x-1/2 rounded-full bg-ink"
            />
          )}
        </motion.button>
      ))}
    </div>
  );
}
