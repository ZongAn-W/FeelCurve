"use client";

// Interaction inspired by 夏夏的AI灵感 · 待办清单 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-checklist.js
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

import { motion } from "motion/react";
import { controlSurface } from "./control-surfaces";

type Props = {
  shrink: number;
  duration: number;
  zh: boolean;
  items: string[];
  onChange?: (ids: number[]) => void;
};
export function SpringCheckbox({ zh, shrink, duration, items, onChange }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [done, set] = useState<number[]>([]);
  const accent = "light-dark(#08765c, #65dfb7)";
  const empty = "light-dark(#e2e5eb, #16171b)";
  return (
    <div className="w-full rounded-[18px] px-3 py-3" style={{ ...controlSurface, backgroundColor: "light-dark(#fff, #303137)" }}>
      <div className="mb-1 flex items-center gap-3 px-1 text-xs font-medium text-muted">
        {zh ? "已完成" : "Completed"}
        <div className="flex flex-1 gap-1" aria-hidden>
          {items.map((_, index) => (
            <span key={index} className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ background: empty }}>
              <span className="block h-full origin-left rounded-full"
                style={{
                  background: accent,
                  transform: index < done.length ? "scaleX(1)" : "scaleX(0)",
                  transition: "transform " + ms + "ms ease-out",
                }}
              />
            </span>
          ))}
        </div>
        <output className="font-mono text-ink tabular-nums" aria-atomic="true">
          {done.length} / {items.length}
        </output>
      </div>
      {items.map((item, i) => {
        const checked = done.includes(i);
        return (
          <button
            key={i}
            type="button"
            role="checkbox"
            aria-checked={checked}
            className="mt-1 flex min-h-11 w-full items-center gap-3 rounded-[11px] text-left focus-visible:outline-2"
            style={{
              padding: "0 8px",
              backgroundColor: checked ? "light-dark(#e0f5ec, #203a34)" : "transparent",
              transition: ms ? "background-color 160ms ease" : "none",
            }}
            onKeyDown={(e) => {
              if (e.repeat && e.key === "Enter") e.preventDefault();
            }}
            onClick={() => {
              const next = checked ? done.filter((x) => x !== i) : [...done, i];
              set(next);
              onChange?.(next);
            }}
          >
            <motion.span
              initial={false}
              animate={{ scale: checked && ms ? [null, 1 - shrink / 100, 1.08, 1] : 1 }}
              transition={checked && ms
                ? { duration: ms / 1000, times: [0, 0.26, 0.68, 1], ease: ["easeOut", "easeOut", "easeInOut"] }
                : { duration: ms / 2000, ease: "easeOut" }}
              style={{
                backgroundColor: checked ? accent : empty,
                color: "light-dark(#fff, #103d33)",
                transition: `background-color ${ms / 2}ms`,
              }}
              className="grid size-6 shrink-0 place-items-center rounded-[7px]"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden>
                <motion.path
                  d="M2 8L6 12L14 4"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  initial={false}
                  animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
                  transition={{ duration: (checked ? 0.84 : 0.5) * ms / 1000, ease: "easeOut" }}
                />
              </svg>
            </motion.span>
            <span className={checked ? "relative text-muted" : "relative"}>
              {item}
              <span
                aria-hidden
                className="absolute inset-x-0 top-1/2 h-px origin-left bg-current"
                style={{
                  transform: checked ? "scaleX(1)" : "scaleX(0)",
                  transition: "transform " + ms + "ms ease-out",
                }}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
