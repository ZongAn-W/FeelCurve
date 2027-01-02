"use client";

// Interaction inspired by 夏夏的AI灵感 · 心情滑块 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/33-slider-mood.js
import { useId } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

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
  const transition = { duration: ms / 1000, ease: "easeOut" as const };
  const mouth = "M24 53 Q40 " + (53 + (value - 3) * curve) + " 56 53";
  return (
    <div className="w-full rounded-3xl border border-line bg-surface px-6 py-3 text-center shadow-lg"
      style={{
        backgroundImage: "radial-gradient(ellipse at 50% 15%, " + fill + "35, transparent 72%)",
      }}>
      <svg width="80" height="80" viewBox="0 0 80 80" className="mx-auto mb-1" aria-hidden>
        <defs>
          <radialGradient id={id + "-shine"} cx="36%" cy="22%" r="76%">
            <stop stopColor="white" stopOpacity=".36" />
            <stop offset=".64" stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor="#522411" stopOpacity=".2" />
          </radialGradient>
        </defs>
        <motion.circle
          cx="40" cy="40" r="38"
          initial={false}
          animate={{ fill }}
          transition={transition}
        />
        <circle cx="40" cy="40" r="38" fill={"url(#" + id + "-shine)"} />
        {[17, 63].map((cx) => (
          <ellipse key={cx} cx={cx} cy="43" rx="6" ry="3.5" fill="#ff6869" opacity=".43" />
        ))}
        <path d="M16 21 Q24 10 38 9" fill="none" stroke="#fff6" strokeWidth="4" strokeLinecap="round" />
        {[27, 53].map((cx) => (
          <motion.ellipse
            key={cx}
            cx={cx} cy="32" rx="3.5"
            initial={false}
            animate={{ ry: 5 - Math.abs(value - 3) * 0.8 }}
            transition={transition}
            fill="#251e27"
          />
        ))}
        <motion.path
          initial={false}
          animate={{ d: mouth }}
          transition={transition}
          stroke="#251e27"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <div className="relative rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
        <div aria-hidden className="pointer-events-none absolute inset-x-[7px] top-1/2 flex h-1 -translate-y-1/2 items-center justify-between rounded-full"
          style={{ background: "linear-gradient(to right," + colors.join(",") + ")" }}>
          {colors.map((color, i) => (
            <span key={color} className="relative flex w-0 justify-center">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: color,
                  transform: i === value - 1 ? "scale(1.65)" : "scale(1)",
                  boxShadow: i === value - 1 ? "0 0 0 2px white, 0 1px 5px #18213a66" : undefined,
                  transition: "transform " + ms + "ms ease-out",
                }}
              />
            </span>
          ))}
        </div>
        <input
          id={id}
          type="range"
          aria-label={zh ? "心情评分" : "Mood score"}
          aria-valuetext={zh ? value + " 分，满分 5 分" : value + " out of 5"}
          min="1"
          max="5"
          value={value}
          onChange={(e) => onChange(+e.target.value)}
          className="relative block h-10! w-full cursor-pointer touch-pan-y opacity-0 forced-colors:opacity-100"
        />
      </div>
      <output htmlFor={id} aria-live="off" className="block font-mono tabular-nums">
        <strong className="text-base leading-5">{value}</strong><span className="text-muted"> / 5</span>
      </output>
    </div>
  );
}
