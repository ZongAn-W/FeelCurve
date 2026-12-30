"use client";
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { row, panel, spring } from "./interaction-tools";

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
  const [score, setScore] = useState(2);
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div style={{ ...panel, ...row, padding: 8, gap: 0 }} onPointerLeave={() => setHover(null)}>
      {[1, 2, 3, 4, 5].map((n) => {
        const lit = n <= (hover ?? score);
        return (
          <button
            type="button"
            key={n}
            aria-pressed={score === n}
            aria-label={zh ? n + " 星" : n + (n === 1 ? " star" : " stars")}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHover(n);
            }}
            onClick={() => {
              setHover(null);
              setScore(n);
            }}
            style={{ height: 56, width: 44, fontSize: 31 }}
          >
            <span
              style={{
                display: "block",
                transform: lit ? "scale(1.16)" : "scale(.92)",
                color: lit ? "#eaaa21" : "#8791a5",
                transition: "color " + ms + "ms, transform " + ms + "ms " + spring,
                transitionDelay: (ms ? (n - 1) * stagger : 0) + "ms",
              }}
            >
              {lit ? "★" : "☆"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
