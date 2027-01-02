"use client";

// Interaction inspired by 夏夏的AI灵感 · 共享展开 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/03-rm17-03.js
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Props = {
  width: number;
  duration: number;
  zh: boolean;
  title: string;
  description: string;
  cover: string;
};
export function ExpandableCard({ zh, width, duration, title, description, cover }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [open, show] = useState(false);
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-label={title + (open ? " · " + description : zh ? "，查看详情" : ", view details")}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
      onClick={() => show(!open)}
      className="relative flex h-[156px] max-w-full items-center overflow-hidden rounded-2xl border! border-line! bg-surface! p-2! text-left shadow-lg"
      style={{ width: open ? width : 146, transition: "width " + ms + "ms" }}
    >
      <span
        className="absolute left-2 top-2 rounded-xl"
        style={{
          background: cover,
          width: open ? 84 : 128,
          height: open ? 138 : 102,
          transition: "all " + ms + "ms",
        }}
      />
      <span
        className="absolute right-3 left-3 font-semibold"
        style={{ top: open ? 34 : 119, left: open ? 104 : 12, transition: "all " + ms + "ms" }}
      >
        {title}
      </span>
      <span
        aria-hidden={!open}
        className="absolute top-16 right-3 left-[104px] text-xs leading-relaxed text-muted"
        style={{ opacity: open ? 1 : 0, transition: "opacity " + ms + "ms" }}
      >
        {description}
      </span>
      <span
        className="absolute top-3 right-3 grid size-6 place-items-center rounded-full bg-surface shadow"
        aria-hidden
      >
        {open ? "−" : "+"}
      </span>
    </button>
  );
}
