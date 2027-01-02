"use client";
import { useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { play } from "./interaction-tools";
import { usePointerPreview } from "./usePointerPreview";

const shape =
  "M24 3 Q25 3 26 5L31 16 43 18 Q46 18 44 21L35 30 37 42 Q37 45 34 44L24 38 14 44 Q11 45 11 42L13 30 4 21 Q2 18 5 18L17 16 22 5Q23 3 24 3Z";

export function StarRating({
  zh,
  stagger,
  duration,
}: {
  zh: boolean;
  stagger: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const id = useId();
  const [score, setScore] = useState(2);
  const [hover, preview] = useState<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const sample = (x: number) => {
    const r = strip.current!.getBoundingClientRect();
    const unit = Math.min(4.999, Math.max(0, ((x - r.left) * 5) / r.width));
    return Math.floor(unit) + (unit % 1 < 0.49 ? 0.5 : 1);
  };
  function choose(n: number) {
    setScore(n);
    preview(null);
    const row = strip.current!;
    row
      .querySelectorAll("svg,i")
      .forEach((el) => el.getAnimations().forEach((animation) => animation.cancel()));
    const target = row.children[Math.ceil(n) - 1];
    play(
      target.querySelector("svg"),
      [
        { transform: "scale(.76)" },
        { transform: "translateY(-7px) rotate(9deg) scale(1.2)", offset: 0.46 },
        { transform: "none" },
      ],
      ms,
    );
    target.querySelectorAll("i").forEach((ray, i) => {
      const axis = "rotate(" + i * 45 + "deg) ";
      play(
        ray,
        [
          { opacity: 1, transform: axis + "translateY(-14px)" },
          { opacity: 0, transform: axis + "translateY(-43px) scaleY(.2)" },
        ],
        ms,
        ms * 0.16,
      );
    });
  }
  const drag = usePointerPreview(score, (e) => sample(e.clientX), choose);
  const shown = drag.dragging ? drag.current : (hover ?? score);
  return (
    <div className="w-full select-none text-center">
      <div className="flex w-full" ref={strip} onPointerLeave={() => preview(null)}>
        {[1, 2, 3, 4, 5].map((n) => {
          const fill = Math.min(1, Math.max(0, shown - n + 1));
          const timing = ms && !drag.dragging ? ms + "ms ease-out " + (n - 1) * stagger + "ms" : "0ms";
          return (
            <button
              type="button"
              key={n}
              {...drag.events}
              aria-pressed={score === n - 0.5 ? "mixed" : score === n}
              aria-label={zh ? n + " 星" : n + (n === 1 ? " star" : " stars")}
              onPointerMove={(e) => {
                drag.events.onPointerMove(e);
                if (!e.buttons && e.pointerType === "mouse") preview(sample(e.clientX));
              }}
              onPointerDown={(e) => {
                preview(null);
                drag.events.onPointerDown(e);
              }}
              onClick={(e) => {
                if (!e.detail) choose(n);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const next = Math.max(0.5, Math.min(5, score + (e.key === "ArrowRight" ? 0.5 : -0.5)));
                  choose(next);
                  (strip.current!.children[Math.ceil(next) - 1] as HTMLButtonElement).focus();
                }
              }}
              className="relative grid h-16 w-1/5 touch-pan-y cursor-pointer place-items-center rounded-xl focus-visible:outline-2"
            >
              <span
                style={{
                  width: "88%",
                  transform: fill ? "scale(1)" : "scale(.91)",
                  transition: "transform " + timing,
                }}
              >
                <svg
                  className="block w-full overflow-visible"
                  viewBox="0 0 48 48"
                  aria-hidden
                  style={{ filter: fill ? "drop-shadow(0 3px 6px #ff990057)" : "none" }}
                >
                  <defs>
                    <linearGradient id={id + n} x2="0" y2="1">
                      <stop stopColor="#ffde68" />
                      <stop offset="1" stopColor="#ff9517" />
                    </linearGradient>
                  </defs>
                  <path
                    d={shape}
                    fill="var(--color-surface-3)"
                    stroke="var(--color-faint)"
                    strokeWidth="1.8"
                  />
                  <path
                    d={shape}
                    fill={"url(#" + id + n + ")"}
                    stroke="var(--demo-warning,#ffe8a2)"
                    strokeWidth="2.4"
                    style={{
                      clipPath: "inset(0 " + (100 - 100 * fill) + "% 0 0)",
                      transition: "clip-path " + timing,
                    }}
                  />
                </svg>
              </span>
              {Array.from({ length: 8 }, (_, i) => (
                <i
                  key={i}
                  aria-hidden
                  className="pointer-events-none absolute h-2 w-0.5 rounded-full bg-amber-400 opacity-0"
                />
              ))}
            </button>
          );
        })}
      </div>
      <output className="mt-3 inline-flex items-center gap-2 text-base font-bold tabular-nums">
        <span className="text-xs font-medium text-muted">
          {drag.dragging || hover !== null ? (zh ? "预览" : "Preview") : zh ? "已评分" : "Rated"}
        </span>
        {shown.toFixed(1)} / 5
      </output>
    </div>
  );
}
