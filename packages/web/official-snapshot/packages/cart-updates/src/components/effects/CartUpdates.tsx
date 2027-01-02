"use client";

// Interaction inspired by 夏夏的AI灵感 · 伸缩胶囊 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/38-count-capsule.js
import { controlSurface, controlWell } from "./control-surfaces";
import { useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

import { motion } from "motion/react";

type Props = {
  width: number;
  duration: number;
  zh: boolean;
  items: { name: string; price: number }[];
  counts: number[];
  onChange: (next: number[]) => void;
};
export function CartUpdates({ zh, width, duration, items, counts, onChange }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const add = useRef<Array<HTMLButtonElement | null>>([]);
  const remove = useRef<Array<HTMLButtonElement | null>>([]);
  const direction = useRef<number[]>([]);
  const money = zh ? "¥" : "$";
  function change(index: number, by: number) {
    const next = counts.map((n, i) => (i === index ? Math.max(0, Math.min(9, n + by)) : n));
    if (next[index] === counts[index]) return;
    direction.current[index] = by;
    if (next[index] === 0) add.current[index]?.focus({ preventScroll: true });
    if (next[index] === 9) remove.current[index]?.focus({ preventScroll: true });
    onChange(next);
  }
  return (
    <div className="w-full rounded-3xl p-4 tabular-nums" style={controlSurface}>
      {items.map(({ name: item, price }, i) => (
        <div key={i} className="flex items-center justify-between gap-1 py-1">
          <div>
            <strong>{item}</strong>
            <div className="text-xs text-muted">
              {money}
              {price}
            </div>
          </div>
          <div
            className="flex h-10 shrink-0 items-center justify-end overflow-hidden rounded-full"
            onKeyDown={(event) => {
              // A held Enter must not activate the opposite button after focus moves.
              if (event.repeat && event.key === "Enter") event.preventDefault();
            }}
            style={{
              background: controlWell,
              width: counts[i] ? width : 40,
              transition: ms ? `width ${ms}ms cubic-bezier(.2,.8,.2,1)` : "none",
            }}
          >
            <button
              type="button"
              ref={(node) => { remove.current[i] = node; }}
              className="h-10 min-w-0 flex-1 cursor-pointer rounded-full text-lg! hover:bg-current/10 focus-visible:outline-2 focus-visible:-outline-offset-4 active:bg-current/15"
              hidden={!counts[i]}
              aria-label={(zh ? "减少" : "Remove ") + item}
              onClick={() => change(i, -1)}
            >
              −
            </button>
            {counts[i] > 0 && (
              <motion.span
                key={counts[i]}
                initial={ms ? { y: (direction.current[i] ?? 1) * 8, opacity: 0.45 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: ms / 1000, ease: "easeOut" }}
                className="w-5 shrink-0 text-center font-bold"
              >
                {counts[i]}
              </motion.span>
            )}
            <button
              type="button"
              className="size-10 shrink-0 cursor-pointer rounded-full bg-indigo-600! text-xl! text-white! focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white active:bg-indigo-700! disabled:cursor-default disabled:opacity-50"
              ref={(el) => {
                add.current[i] = el;
              }}
              aria-label={(zh ? "增加" : "Add ") + item + " (" + counts[i] + ")"}
              disabled={counts[i] >= 9}
              onClick={() => change(i, 1)}
            >
              +
            </button>
          </div>
        </div>
      ))}
      <div className="mt-2 flex justify-between pt-2 font-bold text-base">
        {zh ? "合计" : "Total"}
        <output>
          {money}
          {counts.reduce((sum, n, i) => sum + n * items[i].price, 0)}
        </output>
      </div>
    </div>
  );
}
