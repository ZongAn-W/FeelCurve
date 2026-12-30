"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { keycap, accent, play } from "./interaction-tools";

export function BookmarkToggle({
  zh,
  lift,
  duration,
}: {
  zh: boolean;
  lift: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "收藏书签" : "Bookmark Toggle";
  const [open, setOpen] = useState(false);
  const toggle = { "aria-label": label, "aria-pressed": open, onClick: () => setOpen((v) => !v) };
  const mark = useRef<SVGSVGElement>(null);
  return (
    <button
      type="button"
      {...toggle}
      style={{ ...keycap, width: 68, height: 68 }}
      onClick={() => {
        setOpen(!open);
        play(
          mark.current,
          [
            { transform: "none" },
            { transform: "translateY(-" + lift + "px)" },
            { transform: "scale(1.15,.8)" },
            { transform: "none" },
          ],
          ms,
        );
      }}
    >
      <svg
        ref={mark}
        width="34"
        height="34"
        viewBox="0 0 24 24"
        style={{ transformOrigin: "bottom" }}
      >
        <path
          d="M5 4 Q5 2 7 2 H17 Q19 2 19 4 V22 L12 17 L5 22Z"
          fill={open ? accent : "none"}
          stroke={open ? accent : "currentColor"}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
