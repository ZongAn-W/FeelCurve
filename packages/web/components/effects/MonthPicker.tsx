"use client";

// Interaction inspired by 夏夏的AI灵感 · 月历 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-calendar.js
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

import { motion } from "motion/react";
export const monthDays = (year: number, month: number) =>
  new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
type Props = {
  travel: number;
  duration: number;
  zh: boolean;
  initialDate: string;
  onSelect?: (date: string) => void;
};
export function MonthPicker({ zh, travel, duration, initialDate, onSelect }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [selected, choose] = useState(initialDate);
  const [page, turn] = useState({ month: Date.parse(initialDate + "T00:00:00Z"), sign: 0 });
  const date = new Date(page.month),
    year = date.getUTCFullYear(),
    month = date.getUTCMonth();
  const start = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const days = monthDays(year, month);
  const title = date.toLocaleDateString(zh ? "zh-CN" : "en-US", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  function shift(sign: number) {
    turn({ month: Date.UTC(year, month + sign, 1), sign });
  }
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-lg tabular-nums">
      <div className="flex items-center justify-between text-xs font-semibold">
        <button
          type="button"
          className="h-7 w-10 text-lg!"
          aria-label={zh ? "上个月" : "Previous month"}
          onClick={() => shift(-1)}
        >
          ‹
        </button>
        <span aria-live="polite">{title}</span>
        <button
          type="button"
          className="h-7 w-10 text-lg!"
          aria-label={zh ? "下个月" : "Next month"}
          onClick={() => shift(1)}
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] text-muted">
        {Array.from(zh ? "日一二三四五六" : "SMTWTFS", (s, i) => (
          <span key={i}>{s}</span>
        ))}
      </div>
      <motion.div
        key={page.month}
        initial={{ x: ms ? page.sign * travel : 0 }}
        animate={{ x: 0 }}
        transition={{ duration: ms / 1000 }}
        className="grid grid-cols-7 text-xs"
      >
        {Array.from({ length: 42 }, (_, i) => {
          const day = i - start + 1;
          if (day < 1 || day > days) return <span key={i} className="h-6" />;
          const iso = new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
          return (
            <button
              key={i}
              className="h-6 rounded-full hover:bg-surface-2! aria-pressed:bg-indigo-600! aria-pressed:text-white!"
              type="button"
              aria-label={iso}
              aria-pressed={selected === iso}
              onClick={() => {
                choose(iso);
                onSelect?.(iso);
              }}
            >
              {day}
            </button>
          );
        })}
      </motion.div>
    </div>
  );
}
