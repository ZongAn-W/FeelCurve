"use client";

// Interaction inspired by 夏夏的AI灵感 · 月历 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-calendar.js
import { controlSurface } from "./control-surfaces";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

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
  const [page, turn] = useState(() => {
    const date = new Date(initialDate + "T00:00:00Z");
    return { month: Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1), sign: 0 };
  });
  const [cursor, setCursor] = useState(initialDate);
  const currentDay = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  useLayoutEffect(() => {
    if (moveFocus.current) currentDay.current?.focus({ preventScroll: true });
    moveFocus.current = false;
  }, [cursor]);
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
    const next = Date.UTC(year, month + sign, 1);
    const iso = new Date(next).toISOString().slice(0, 10);
    setCursor(selected.slice(0, 7) === iso.slice(0, 7) ? selected : iso);
    turn({ month: next, sign });
  }
  function navigate(e: KeyboardEvent<HTMLButtonElement>, day: number) {
    const offsets: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const shift = e.key === "PageUp" ? -1 : e.key === "PageDown" ? 1 : 0;
    const delta = offsets[e.key];
    if (!shift && typeof delta !== "number") return;
    e.preventDefault();
    const target = new Date(Date.UTC(year, month + shift,
      shift ? Math.min(day, monthDays(year, month + shift)) : day + delta));
    const next = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), 1);
    moveFocus.current = true;
    setCursor(target.toISOString().slice(0, 10));
    if (next !== page.month) turn({ month: next, sign: Math.sign(next - page.month) });
  }
  return (
    <div className="w-full overflow-hidden rounded-2xl pb-1.5 tabular-nums" style={controlSurface}>
      <div className="mb-1.5 flex items-center justify-between px-1.5 text-sm font-semibold" style={{ background: "light-dark(#eef1ff, #323750)" }}>
        <button
          type="button"
          className="grid h-8 w-10 place-items-center rounded-lg hover:bg-current/10! focus-visible:outline-2"
          aria-label={zh ? "上个月" : "Previous month"}
          onClick={() => shift(-1)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="m10 3-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <span aria-live="polite">{title}</span>
        <button
          type="button"
          className="grid h-8 w-10 place-items-center rounded-lg hover:bg-current/10! focus-visible:outline-2"
          aria-label={zh ? "下个月" : "Next month"}
          onClick={() => shift(1)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
            <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="grid grid-cols-7 px-2 text-center text-[11px] font-medium text-muted">
        {Array.from(zh ? "日一二三四五六" : "SMTWTFS", (s, i) => (
          <span key={i}>{s}</span>
        ))}
      </div>
      <motion.div
        key={page.month}
        initial={ms && page.sign ? { x: page.sign * travel, opacity: 0.45 } : false}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: ms / 1000, ease: [0.2, 0.75, 0.25, 1] }}
        className="grid grid-cols-7 px-2 text-xs"
      >
        {Array.from({ length: 42 }, (_, i) => {
          const day = i - start + 1;
          if (day < 1 || day > days) return <span key={i} className="h-6" />;
          const iso = new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
          return (
            <button
              key={i}
              ref={cursor === iso ? currentDay : null}
              tabIndex={cursor === iso ? 0 : -1}
              onKeyDown={(e) => navigate(e, day)}
              className="group grid h-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2"
              type="button"
              aria-label={iso}
              aria-pressed={selected === iso}
              onClick={() => {
                setCursor(iso);
                choose(iso);
                onSelect?.(iso);
              }}
            >
              <span
                className={"grid size-6 place-items-center rounded-full group-hover:bg-surface-2 " +
                  (selected === iso
                    ? "bg-indigo-600! font-semibold text-white"
                    : i % 7 === 0 || i % 7 === 6 ? "text-muted" : "")}
                style={{ transition: "background-color " + ms / 2 + "ms" }}
              >
                {day}
              </span>
            </button>
          );
        })}
      </motion.div>
    </div>
  );
}
