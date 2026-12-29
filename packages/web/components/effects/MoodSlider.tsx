"use client";

// Interaction inspired by 夏夏的AI灵感 · 心情滑块 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/33-slider-mood.js
import { useId } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

import { motion } from "motion/react";

type Props = {
  curve: number;
  duration: number;
  zh: boolean;
  value: number;
  onChange: (score: number) => void;
};
export function MoodSlider({ zh, curve, duration, value, onChange }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const id = useId();
  const colors = ["#fc8770", "#ffab65", "#ffcf52", "#abd96a", "#56d6ad"];
  const fill = colors[value - 1];
  return (
    <div className="w-full rounded-3xl border border-line bg-surface px-6 py-4 text-center shadow-lg">
      <svg width="80" height="80" viewBox="0 0 80 80" className="mx-auto mb-3" aria-hidden>
        <circle cx="40" cy="40" r="38" fill={fill} style={{ transition: "fill " + ms + "ms" }} />
        {[27, 53].map((cx) => (
          <ellipse key={cx} cx={cx} cy="32" rx="3.5" ry="5" fill="#251e27" />
        ))}
        <motion.path
          d="M24 53 Q40 53 56 53"
          animate={{ d: "M24 53 Q40 " + (53 + (value - 3) * curve) + " 56 53" }}
          transition={{ duration: ms / 1000 }}
          stroke="#251e27"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <input
        id={id}
        type="range"
        aria-label={zh ? "心情评分" : "Mood score"}
        min="1"
        max="5"
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full cursor-pointer"
        style={
          {
            "--accent": fill,
            "--fill": (value - 1) * 25 + "%",
            "--border-strong": "var(--color-surface-3)",
            "--surface": "var(--color-surface)",
          } as React.CSSProperties
        }
      />
      <output htmlFor={id} className="block font-mono">
        {value} / 5
      </output>
    </div>
  );
}
