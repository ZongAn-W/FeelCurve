"use client";
import { useRef, useState, useEffect } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { center, panel } from "./interaction-tools";

export function CardShuffle({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const label = zh ? "卡片洗牌" : "Card Shuffle";
  const [top, setTop] = useState(0);
  const [away, setAway] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <button
      type="button"
      aria-label={label + " " + (top + 1)}
      style={{ ...center, width: "100%", height: 150 }}
      onClick={() => {
        if (away) return;
        if (!ms) {
          setTop((top + 1) % 3);
          return;
        }
        setAway(true);
        timer.current = setTimeout(() => {
          setTop((top + 1) % 3);
          setAway(false);
        }, ms / 2);
      }}
    >
      {[0, 1, 2].map((i) => {
        const depth = (i - top + 3) % 3;
        return (
          <span
            key={i}
            style={{
              ...panel,
              ...center,
              gridArea: "1/1",
              zIndex: 3 - depth,
              background: ["#5445b6", "#137d79", "#bf465f"][i],
              width: 88,
              height: 114,
              color: "white",
              fontWeight: 700,
              fontSize: 40,
              transform:
                "translateX(" +
                (away && !depth ? travel : -12 - depth * 8) +
                "px) rotate(" +
                (away && !depth ? 18 : -depth * 7) +
                "deg)",
              transition: "transform " + ms / 2 + "ms",
            }}
          >
            {["♠", "♦", "♣"][i]}
          </span>
        );
      })}
    </button>
  );
}
