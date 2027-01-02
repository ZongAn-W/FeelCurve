"use client";

// Interaction inspired by 夏夏的AI灵感 · 多行输入与字数反馈 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/16-geo-textarea.js
import { useId } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function countCharacters(s: string) {
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)).length;
}
type Props = {
  limit: number;
  duration: number;
  zh: boolean;
  value: string;
  onChange: (s: string) => void;
};
export function CharacterCounter({ zh, limit, duration, value, onChange }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const id = useId();
  const count = countCharacters(value);
  const over = count > limit;
  return (
    <div className="w-full rounded-2xl border border-line bg-surface p-4 shadow-lg focus-within:ring-2 focus-within:ring-indigo-500">
      <textarea
        rows={3}
        aria-label={zh ? "备注" : "Notes"}
        aria-describedby={id}
        aria-invalid={over}
        placeholder={zh ? "写点备注…" : "Add a note…"}
        className="w-full resize-none border-none bg-transparent outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="mt-2 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
          <div
            className={"h-full rounded-full " + (over ? "bg-rose-500" : "bg-indigo-500")}
            style={{
              width: Math.min(100, (100 * count) / limit) + "%",
              transition: "width " + ms + "ms",
            }}
          />
        </div>
        <output className="text-xs tabular-nums" id={id}>
          {over ? (zh ? "超出 " : "Over by ") + (count - limit) : count + " / " + limit}
        </output>
      </div>
    </div>
  );
}
