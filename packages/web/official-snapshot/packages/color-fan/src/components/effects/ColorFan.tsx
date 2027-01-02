"use client";

// Interaction inspired by 夏夏的AI灵感 · 纸扇色卡 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/39-color-fan.js
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

type Props = {
  compact?: boolean;
  spread: number;
  duration: number;
  zh: boolean;
  colors: string[];
  playingCards?: boolean;
  onSelect?: (hex: string) => void;
};
export function ColorFan({
  zh,
  compact,
  spread,
  duration,
  colors,
  onSelect,
  playingCards = false,
}: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [index, setIndex] = useState(2);
  const cards = useRef<Array<HTMLButtonElement | null>>([]);
  const active = Math.min(index, colors.length - 1);
  const [open, setOpen] = useState(false);
  const [folded, fold] = useState(false);
  const pin = useRef<HTMLButtonElement>(null);
  const [copied, copy] = useState("");
  const gesture = useRef(false);
  const choose = (i: number) => {
    setIndex(i);
    copy("");
    onSelect?.(colors[i]);
  };
  const sweep = usePointerPreview(
    active,
    (e, start) => {
      const r = pin.current!.getBoundingClientRect();
      if (e.type === "pointerdown") gesture.current = false;
      if (Math.abs(e.clientX - start.x) > 3) gesture.current = true;
      if (!gesture.current) return Number(e.currentTarget.dataset.index);
      const a =
        (Math.atan2(e.clientX - r.left - r.width / 2, Math.max(1, r.top + r.height / 2 - e.clientY)) *
          180) /
        Math.PI;
      return Math.max(
        0,
        Math.min(colors.length - 1, Math.round((a / spread + 0.5) * (colors.length - 1))),
      );
    },
    choose,
  );
  if (playingCards) {
    return (
      <button
        type="button"
        aria-pressed={open}
        aria-label={zh ? "展开手牌" : "Fan out hand"}
        onClick={() => setOpen((v) => !v)}
        className="relative grid h-[196px] w-full cursor-pointer place-items-center rounded-xl"
      >
        {["A♠", "K♥", "Q♣", "J♦", "10♠"].map((rank, i) => (
          <span
            key={rank}
            aria-hidden
            className="col-start-1 row-start-1 h-[104px] w-[68px] rounded-lg border border-line bg-surface p-1.5 text-left font-bold shadow-md"
            style={{
              transformOrigin: "50% 110%",
              transform: "rotate(" + (i - 2) * (open ? spread / 4 : 2) + "deg)",
              transition: "transform " + ms + "ms cubic-bezier(.25,1.25,.5,1)",
              color: i % 2 ? "#e45562" : "var(--color-ink)",
            }}
          >
            {rank}
            <span className="block text-center text-3xl">{rank.slice(-1)}</span>
          </span>
        ))}
      </button>
    );
  }
  if (!colors.length) return null;
  const value = colors[sweep.current];
  const transition =
    ms && !sweep.dragging ? "transform " + ms + "ms cubic-bezier(.22,1.24,.36,1)" : "none";
  return (
    <div
      className="relative w-full select-none text-center"
      style={{ height: compact ? 196 : 260, containerType: "inline-size" }}
    >
      {colors.map((color, i) => {
        const selected = i === sweep.current;
        const angle = colors.length === 1 ? 0 : (i / (colors.length - 1) - 0.5) * spread;
        return (
          <button
            type="button"
            key={i}
            aria-label={(zh ? "色卡 " : "Swatch ") + (i + 1) + " " + color}
            data-index={i}
            disabled={folded}
            aria-pressed={i === active}
            ref={(node) => {
              cards.current[i] = node;
            }}
            {...sweep.events}
            onKeyDown={(event) => {
              const last = colors.length - 1;
              const next =
                event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? last
                    : event.key === "ArrowLeft"
                      ? (i + last) % colors.length
                      : event.key === "ArrowRight"
                        ? (i + 1) % colors.length
                        : null;
              if (next === null) return;
              event.preventDefault();
              cards.current[next]?.focus({ preventScroll: true });
            }}
            onClick={(e) => {
              if (!e.detail) choose(i);
            }}
            className="absolute bottom-10 left-1/2 touch-pan-y cursor-pointer rounded-xl focus-visible:z-20! focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              width: "20%",
              height: "min(56cqw, " + (compact ? 132 : 184) + "px)",
              marginLeft: "-10%",
              transformOrigin: "50% calc(100% - 30px)",
              transform:
                "rotate(" +
                (folded ? 0 : angle) +
                "deg) translateY(" +
                (selected && !folded ? -16 : 0) +
                "px)",
              transition,
              zIndex: selected ? colors.length + 1 : i + 1,
              background:
                "linear-gradient(to bottom,transparent 28%,#ffffff4d 28% 47%,#ffffff92 47% 64%,#fff9ed 64%)," +
                color,
              boxShadow: "inset 0 0 0 1px #ffffff69,0 3px 6px #11142032,0 12px 22px #1a1b2629",
            }}
          >
            {selected && !folded && (
              <svg
                aria-hidden
                style={{ transform: "rotate(" + -angle + "deg)", transition }}
                className="absolute top-[6%] left-1/2 size-5 -translate-x-1/2"
                viewBox="0 0 20 20"
              >
                <path
                  d="m4 10 4 4 8-8"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </button>
        );
      })}
      <button
        type="button"
        className="absolute bottom-12 left-1/2 z-30 grid size-11 -translate-x-1/2 cursor-pointer place-items-center rounded-full"
        aria-label={zh ? "展开或收拢色卡" : "Open or fold swatches"}
        aria-expanded={!folded}
        ref={pin}
        onClick={() => fold(!folded)}
      >
        <span
          className="size-6 rounded-full"
          style={{
            background:
              "radial-gradient(circle,#454039 12%,#181613 14%,transparent 22%),conic-gradient(#a89e87,#fffffa,#847761,#fffefa,#a89e87)",
            boxShadow: "0 2px 3px #3a302d45,inset 0 0 0 1px #8175626b",
          }}
        />
      </button>
      <button
        type="button"
        className="absolute bottom-0 left-1/2 flex h-9 -translate-x-1/2 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3 font-mono text-sm font-semibold"
        aria-label={(zh ? "复制色值 " : "Copy color ") + value}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            copy(value);
          } catch {
            copy("error");
          }
        }}
      >
        <span className="size-3 rounded-full" style={{ background: value }} />
        <output>{value}</output>
        <span role="status">
          {copied === value ? (
            "✓"
          ) : copied === "error" ? (
            zh ? (
              "复制失败"
            ) : (
              "Copy failed"
            )
          ) : (
            <svg
              aria-hidden
              width="15"
              height="15"
              viewBox="0 0 16 16"
              stroke="currentColor"
              fill="none"
            >
              <rect x="6" y="6" width="9" height="9" rx="2" />
              <path d="M4 11H2V2h9v2" />
            </svg>
          )}
        </span>
      </button>
    </div>
  );
}
