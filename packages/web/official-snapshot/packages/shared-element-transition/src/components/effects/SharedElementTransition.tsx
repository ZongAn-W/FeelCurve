"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { alpine, coast, dunes } from "./studio-art";

export function SharedElementTransition({
  zh,
  size,
  duration,
  compact,
}: {
  zh: boolean;
  size: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [active, open] = useState<number | null>(null);
  const [front, raise] = useState(0);
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const labels = zh
    ? ["雪山与湖", "海角灯塔", "沙丘落日"]
    : ["Alpine lake", "Cape light", "Desert sunset"];
  const rowHeight = size + 12;
  const count = compact ? 2 : 3;
  const travel = ms + "ms cubic-bezier(.28,.82,.22,1)";
  function close() {
    if (active === null) return;
    open(null);
    buttons.current[active]?.focus({ preventScroll: true });
  }
  return (
    <div
      className="relative isolate w-full overflow-hidden rounded-[22px] bg-surface text-ink shadow-lg"
      style={{ height: rowHeight * count + 12 }}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      {[alpine, coast, dunes].slice(0, count).map((art, i) => {
        const expanded = i === active;
        const hidden = active !== null && !expanded;
        const top = 12 + i * rowHeight;
        return (
          <button
            key={i}
            type="button"
            ref={(el) => {
              buttons.current[i] = el;
            }}
            aria-label={expanded ? (zh ? "返回列表" : "Back to list") : labels[i]}
            aria-expanded={expanded}
            disabled={hidden}
            className="absolute left-0 w-full text-left focus-visible:outline-2"
            style={{
              height: expanded ? "100%" : size,
              top: expanded ? 0 : top,
              zIndex: i === front ? 2 : 1,
              outlineOffset: -3,
              opacity: hidden ? 0 : 1,
              transition: `height ${travel},top ${travel},opacity ${ms * 0.48}ms`,
            }}
            onClick={() => {
              if (expanded) close();
              else {
                raise(i);
                open(i);
              }
            }}
          >
            <span
              className="absolute inset-y-0 right-4 flex items-center justify-between gap-2 text-sm font-semibold"
              style={{
                left: size + 24,
                opacity: expanded ? 0 : 1,
                transition: "opacity " + ms * 0.45 + "ms",
              }}
            >
              {labels[i]}
              <svg
                aria-hidden
                width="18"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M4 16 16 4M5 4H16V15" />
              </svg>
            </span>
            <span
              data-cover=""
              aria-hidden
              className="absolute top-0 block h-full overflow-hidden"
              style={{
                left: expanded ? 0 : 12,
                width: expanded ? "100%" : size,
                borderRadius: expanded ? 0 : 13,
                background: art + " center / cover",
                transition: `left ${travel},width ${travel},border-radius ${travel}`,
              }}
            >
              <span
                className="absolute inset-x-0 bottom-0 flex h-1/2 items-end p-4 text-lg font-bold whitespace-nowrap text-white"
                style={{
                  background: "linear-gradient(transparent,#060f24bf)",
                  opacity: expanded ? 1 : 0,
                  transition: "opacity " + ms * 0.52 + "ms",
                }}
              >
                {labels[i]}
              </span>
            </span>
            <span
              aria-hidden
              className="absolute top-3 left-3 grid size-9 place-items-center rounded-full bg-black/50 text-white"
              style={{ opacity: expanded ? 1 : 0, transition: "opacity " + ms * 0.5 + "ms" }}
            >
              <svg width="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2">
                <path d="M11 4 3 12l8 8M3 12h18" />
              </svg>
            </span>
          </button>
        );
      })}
    </div>
  );
}
