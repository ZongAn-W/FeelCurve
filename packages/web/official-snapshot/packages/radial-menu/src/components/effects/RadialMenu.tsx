"use client";

// Interaction inspired by 夏夏的AI灵感 · 环形散开 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/06-rm01-01.js
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Props = {
  radius: number;
  duration: number;
  zh: boolean;
  items: string[];
  onSelect?: (i: number) => void;
};
export function RadialMenu({ zh, radius, duration, items, onSelect }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const trigger = useRef<HTMLButtonElement>(null);
  const [open, show] = useState(false);
  const [choice, set] = useState<number | null>(null);
  function close() {
    show(false);
    trigger.current?.focus();
  }
  return (
    <div
      className="relative grid h-[212px] w-full place-items-center"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-label={zh ? "添加素材" : "Add media"}
        onClick={() => show(!open)}
        className="grid size-14 place-items-center rounded-full bg-indigo-600! text-xs! text-white! shadow-lg"
      >
        <span
          style={{
            fontSize: open || choice === null ? 24 : 12,
            transform: open ? "rotate(45deg)" : "none",
            transition: "transform " + ms + "ms",
          }}
        >
          {open || choice === null ? "+" : items[choice]}
        </span>
      </button>
      {items.map((item, i) => (
        <button
          key={i}
          type="button"
          inert={!open}
          tabIndex={open ? 0 : -1}
          className="absolute grid h-11 min-w-11 place-content-center rounded-full border! border-line! bg-surface! px-1! text-xs! font-semibold! shadow-md"
          style={{
            transform:
              "translate(" +
              [0, radius, 0, -radius][i] +
              "px," +
              [-radius, 0, radius, 0][i] +
              "px) scale(" +
              (open ? 1 : 0) +
              ")",
            opacity: open ? 1 : 0,
            transition:
              "all " + ms + "ms cubic-bezier(.2,.9,.25,1.22) " + (open ? (i * ms) / 6 : 0) + "ms",
          }}
          onClick={() => {
            set(i);
            onSelect?.(i);
            close();
          }}
        >
          {item}
        </button>
      ))}
      <span className="sr-only" role="status">
        {choice !== null ? items[choice] : ""}
      </span>
    </div>
  );
}
