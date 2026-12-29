"use client";

// Interaction inspired by 夏夏的AI灵感 · 待办清单 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-checklist.js
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

import { motion } from "motion/react";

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
  return (
    <div className="w-full rounded-3xl border border-line bg-surface p-4 shadow-lg">
      <div className="mb-1 flex items-center justify-between text-xs text-muted">
        {zh ? "已完成" : "Completed"}
        <output>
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
            className="flex h-10 w-full items-center gap-3 rounded-md text-left"
            onClick={() => {
              const next = checked ? done.filter((x) => x !== i) : [...done, i];
              set(next);
              onChange?.(next);
            }}
          >
            <motion.span
              animate={{ scale: checked && ms ? [1, 1 - shrink / 100, 1.08, 1] : 1 }}
              transition={{ duration: ms / 1000 }}
              className={
                "rounded-lg border p-1 " +
                (checked ? "border-indigo-600 bg-indigo-600" : "border-current")
              }
            >
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden>
                <motion.path
                  d="M2 8L6 12L14 4"
                  fill="none"
                  stroke="white"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  initial={false}
                  animate={{ pathLength: checked ? 1 : 0 }}
                  transition={{ duration: ms / 1000 }}
                />
              </svg>
            </motion.span>
            <span className={checked ? "text-muted line-through" : ""}>{item}</span>
          </button>
        );
      })}
    </div>
  );
}
