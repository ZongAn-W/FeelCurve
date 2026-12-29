"use client";

// Interaction inspired by 夏夏的AI灵感 · 纸扇色卡 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-fan.js
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Props = {
  spread: number;
  duration: number;
  zh: boolean;
  colors: string[];
  onSelect?: (hex: string) => void;
};
export function ColorFan({ zh, spread, duration, colors, onSelect }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [index, set] = useState(2);
  return (
    <div className="relative h-[196px] w-full text-center">
      <output className="rounded-full border border-line bg-surface px-3 py-1 font-mono">
        {colors[index]}
      </output>
      {colors.map((color, i) => {
        const selected = i === index;
        return (
          <button
            key={i}
            type="button"
            aria-label={(zh ? "色卡 " : "Swatch ") + (i + 1) + " " + color}
            aria-pressed={selected}
            onClick={() => {
              set(i);
              onSelect?.(color);
            }}
            className="absolute bottom-4 left-1/2 -ml-[22px] h-[118px] w-11 origin-[50%_98px] rounded-xl border! border-white/40! shadow-lg focus-visible:z-20"
            style={{
              background: color,
              transform:
                "rotate(" +
                ((i - 2) * spread) / 4 +
                "deg) translateY(" +
                (selected ? -16 : 0) +
                "px)",
              transition: "transform " + ms + "ms cubic-bezier(.25,1.4,.5,1)",
              zIndex: selected ? 5 : undefined,
            }}
          >
            <span className="absolute inset-x-2 top-3 h-5 rounded-md bg-white/45" />
            <span className="absolute inset-x-2 top-9 h-5 rounded-md bg-white/20" />
          </button>
        );
      })}
      <span className="pointer-events-none absolute bottom-7 left-1/2 z-10 size-4 -translate-x-1/2 rounded-full border-4 border-white bg-slate-400 shadow-md" />
    </div>
  );
}
