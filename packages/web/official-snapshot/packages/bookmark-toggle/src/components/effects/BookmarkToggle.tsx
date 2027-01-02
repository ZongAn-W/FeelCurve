"use client";
import { useId, useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { play } from "./interaction-tools";

const ribbon = "M14 8Q14 4 18 4H46Q50 4 50 8V56Q50 60 46 58L32 48 18 58Q14 60 14 56Z";

export function BookmarkToggle({
  zh,
  lift,
  duration,
  compact,
}: {
  zh: boolean;
  lift: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [saved, set] = useState(false);
  const mark = useRef<SVGSVGElement>(null);
  const id = useId();
  const size = compact ? 94 : 122;
  return (
    <button
      type="button"
      aria-label={zh ? "收藏书签" : "Bookmark"}
      aria-pressed={saved}
      onKeyDown={(e) => {
        if (e.repeat && e.key === "Enter") e.preventDefault();
      }}
      onClick={() => {
        set(!saved);
        play(
          mark.current,
          [
            { transform: "none" },
            {
              transform: "translateY(-" + lift + "px) rotate(" + (saved ? -8 : 6) + "deg)",
              offset: 0.36,
            },
            { transform: "scale(1.12,.83)", offset: 0.68 },
            { transform: "scale(.97,1.05)", offset: 0.86 },
            { transform: "none" },
          ],
          ms,
        );
      }}
      className={
        (ms ? "active:scale-95 " : "") +
        "relative grid cursor-pointer place-items-center rounded-[29%] focus-visible:outline-2"
      }
      style={{
        width: size,
        height: size,
        transition: "transform " + ms * 0.3 + "ms,box-shadow " + ms + "ms",
        background: "linear-gradient(140deg,var(--demo-panel,#484954),var(--demo-inset,#25242e))",
        boxShadow:
          "inset 0 1px 2px #ffffff68,inset 0 -2px 1px #11182712,0 4px 0 var(--demo-switch-track,#111218),0 12px 24px " +
          (saved ? "#744aff48" : "#100a201f"),
      }}
    >
      <svg
        ref={mark}
        aria-hidden
        viewBox="0 0 64 64"
        className="w-[58%] overflow-visible"
        style={{ transformOrigin: "50% 88%", filter: "drop-shadow(0 3px 2px #16073033)" }}
      >
        <defs>
          <linearGradient id={id} x2=".4" y2="1">
            <stop stopColor="#beafff" />
            <stop offset=".42" stopColor="#9671ff" />
            <stop offset="1" stopColor="#6441e5" />
          </linearGradient>
        </defs>
        <path
          d={ribbon}
          fill="none"
          stroke={saved ? "#af99ff" : "currentColor"}
          strokeWidth="4"
          strokeLinejoin="round"
          style={{ transition: "stroke " + ms + "ms" }}
        />
        <path
          d={ribbon}
          fill={"url(#" + id + ")"}
          style={{
            clipPath: saved ? "inset(0 0 0 0)" : "inset(100% 0 0 0)",
            transition: "clip-path " + ms * 0.68 + "ms ease-out",
          }}
        />
        <path
          d="M23 27l6 6 12-13"
          fill="none"
          stroke="white"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={saved ? 0 : 1}
          style={{
            transition:
              "stroke-dashoffset " + ms * 0.36 + "ms ease-out " + (saved ? ms * 0.54 : 0) + "ms",
          }}
        />
      </svg>
    </button>
  );
}
