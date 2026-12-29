"use client";

// Interaction inspired by 夏夏的AI灵感 · 伸缩胶囊 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/38-count-capsule.js
import { useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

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
  const money = zh ? "¥" : "$";
  function change(index: number, by: number) {
    const next = counts.map((n, i) => (i === index ? Math.max(0, Math.min(9, n + by)) : n));
    if (next[index] === 0) add.current[index]?.focus();
    if (next[index] === 9) add.current[index]?.parentElement?.querySelector("button")?.focus();
    onChange(next);
  }
  return (
    <div className="w-full rounded-3xl border border-line bg-surface p-4 shadow-lg tabular-nums">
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
            className="flex h-10 items-center justify-end overflow-hidden rounded-full bg-surface-2"
            style={{ width: counts[i] ? width : 40, transition: "width " + ms + "ms" }}
          >
            <button
              type="button"
              className="h-10 flex-1 text-lg!"
              hidden={!counts[i]}
              aria-label={(zh ? "减少" : "Remove ") + item}
              onClick={() => change(i, -1)}
            >
              −
            </button>
            {counts[i] > 0 && (
              <motion.span
                key={counts[i]}
                initial={{ y: ms ? 8 : 0 }}
                animate={{ y: 0 }}
                transition={{ duration: ms / 1000 }}
                className="w-5 text-center font-bold"
              >
                {counts[i]}
              </motion.span>
            )}
            <button
              type="button"
              className="size-10 shrink-0 rounded-full bg-indigo-600! text-xl! text-white! disabled:opacity-50"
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
      <div className="mt-2 flex justify-between border-t border-line pt-2 font-semibold">
        {zh ? "合计" : "Total"}
        <output>
          {money}
          {counts.reduce((sum, n, i) => sum + n * items[i].price, 0)}
        </output>
      </div>
    </div>
  );
}
