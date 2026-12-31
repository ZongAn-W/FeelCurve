"use client";

// Interaction inspired by 夏夏的AI灵感 · 纸扇色卡 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-fan.js
import { useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

type Props = {
  spread: number;
  duration: number;
  zh: boolean;
  colors: string[];
  playingCards?: boolean;
  onSelect?: (hex: string) => void;
};
export function ColorFan({ zh, spread, duration, colors, onSelect, playingCards = false }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [index, setIndex] = useState(2);
  const cards = useRef<Array<HTMLButtonElement | null>>([]);
  const active = Math.min(index, colors.length - 1);
  const [open, setOpen] = useState(false);
  if (playingCards) {
    return (
      <button type="button" aria-pressed={open}
        aria-label={zh ? "展开手牌" : "Fan out hand"}
        onClick={() => setOpen(v => !v)}
        className="relative grid h-[196px] w-full cursor-pointer place-items-center rounded-xl">
        {["A♠", "K♥", "Q♣", "J♦", "10♠"].map((rank, i) => (
          <span key={rank} aria-hidden
            className="col-start-1 row-start-1 h-[104px] w-[68px] rounded-lg border border-line bg-surface p-1.5 text-left font-bold shadow-md"
            style={{
              transformOrigin: "50% 110%",
              transform: "rotate(" + (i - 2) * (open ? spread / 4 : 2) + "deg)",
              transition: "transform " + ms + "ms cubic-bezier(.25,1.25,.5,1)",
              color: i % 2 ? "#e45562" : "var(--color-ink)",
            }}>
            {rank}<span className="block text-center text-3xl">{rank.slice(-1)}</span>
          </span>
        ))}
      </button>
    );
  }
  if (!colors.length) return null;
  return (
    <div className="relative h-[196px] w-full text-center">
      <output className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-mono">
        <span aria-hidden className="size-3 rounded-full" style={{ backgroundColor: colors[active] }} />
        {colors[active]}
      </output>
      {colors.map((color, i) => {
        const selected = i === active;
        const angle = colors.length === 1 ? 0 : (i / (colors.length - 1) - 0.5) * spread;
        return (
          <button
            key={i}
            type="button"
            aria-label={(zh ? "色卡 " : "Swatch ") + (i + 1) + " " + color}
            aria-pressed={selected}
            ref={(node) => { cards.current[i] = node; }}
            onKeyDown={(event) => {
              const last = colors.length - 1;
              const next = event.key === "Home" ? 0
                : event.key === "End" ? last
                : event.key === "ArrowLeft" ? (i + last) % colors.length
                : event.key === "ArrowRight" ? (i + 1) % colors.length
                : null;
              if (next === null) return;
              event.preventDefault();
              cards.current[next]?.focus({ preventScroll: true });
            }}
            onClick={() => {
              setIndex(i);
              onSelect?.(color);
            }}
            className="absolute bottom-4 left-1/2 -ml-[22px] h-[118px] w-11 cursor-pointer origin-[50%_98px] rounded-xl border! border-white/40! shadow-lg focus-visible:z-20! focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              background: color,
              transform: `rotate(${angle}deg) translateY(${selected ? -16 : 0}px)`,
              transition: ms ? `transform ${ms}ms cubic-bezier(.25,1.25,.5,1)` : "none",
              zIndex: selected ? 5 : undefined,
            }}
          >
            <span className="absolute inset-x-2 top-3 h-5 rounded-md bg-white/45" />
            <span className="absolute inset-x-2 top-9 h-5 rounded-md bg-white/20" />
            {selected && (
              <svg aria-hidden viewBox="0 0 20 20" className="absolute left-3 top-3 size-5">
                <path d="m5 10 3 3 7-7" fill="none" stroke="#132132" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        );
      })}
      <span className="pointer-events-none absolute bottom-7 left-1/2 z-10 size-4 -translate-x-1/2 rounded-full border-4 border-white bg-slate-400 shadow-md" />
    </div>
  );
}
