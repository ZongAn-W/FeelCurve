"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { BURST } from "../../content/effects/like-burst/constants";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { controlSurface } from "./control-surfaces";

const colors = ["#F63C63", "#FF9242", "#ED5EA9", "#FF6658"];

export function burstPoint(index: number, count: number, radius: number) {
  const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
  const distance = index % 2 === 0 ? radius : radius * 0.76;
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance };
}

type LikeBurstProps = Partial<typeof BURST> & {
  label: string;
  liked: boolean;
  onChange: (liked: boolean) => void;
  children?: React.ReactNode;
};

export function LikeBurst({
  label,
  liked,
  onChange,
  children,
  count = BURST.count,
  radius = BURST.radius,
  bounce = BURST.bounce,
  duration = BURST.duration,
}: LikeBurstProps) {
  const reduced = useReducedMotion();
  // Capture the burst at activation so moving a slider mid-flight cannot
  // change the number of particles or restart the heart's bounce.
  const [burst, setBurst] = useState<typeof BURST | null>(null);
  const playing = liked && !reduced ? burst : null;
  useEffect(() => {
    if (reduced || !liked) setBurst(null);
  }, [reduced, liked]);

  return (
    <button
      type="button"
      data-demo="like-burst"
      aria-label={label}
      aria-pressed={liked}
      onKeyDown={(event) => {
        if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
      }}
      onClick={() => {
        setBurst(!reduced && !liked ? { count, radius, bounce, duration } : null);
        onChange(!liked);
      }}
      className="mx-auto flex w-fit cursor-pointer items-center justify-center gap-3 rounded-full outline-offset-4 focus-visible:outline-2"
      style={{
        ...controlSurface,
        padding: "15px 25px",
        backgroundColor: liked ? "light-dark(#ffe5ec, #492936)" : controlSurface.backgroundColor,
        color: liked ? "light-dark(#ae2145, #ffacbf)" : "var(--color-ink)",
        transition: reduced ? "none" : "background-color 180ms ease, color 180ms ease",
      }}
    >
      <span className="pointer-events-none relative size-10" aria-hidden>
        {playing && (
          <motion.span
            className="absolute inset-0"
            initial={{ opacity: 1 }}
            animate={{ opacity: [1, 1, 0] }}
            transition={{ duration: playing.duration / 1000, times: [0, 0.68, 1] }}
            onAnimationComplete={() => setBurst((current) => current === playing ? null : current)}
          >
            {Array.from({ length: playing.count }, (_, i) => {
              const point = burstPoint(i, playing.count, playing.radius);
              const size = i % 2 === 0 ? 8 : 5;
              return (
                <motion.span
                  key={i}
                  data-particle=""
                  className="absolute top-1/2 left-1/2 rounded-full"
                  style={{
                    width: size,
                    height: size,
                    margin: -size / 2,
                    backgroundColor: colors[i % colors.length],
                  }}
                  initial={{ x: 0, y: 0, scale: 0 }}
                  animate={{ ...point, scale: [0, 1, 0] }}
                  transition={{
                    duration: playing.duration / 1000,
                    ease: [0.18, 0.75, 0.3, 1],
                    scale: {
                      duration: playing.duration / 1000,
                      times: [0, 0.24, 1],
                      ease: ["easeOut", "easeIn"],
                    },
                  }}
                />
              );
            })}
          </motion.span>
        )}
        <motion.svg
          key={playing ? "pop" : "still"}
          className="relative size-full"
          viewBox="0 0 32 32"
          fill={liked ? "#ED365C" : "none"}
          stroke={liked ? "#ED365C" : "currentColor"}
          strokeWidth="2.25"
          strokeLinejoin="round"
          initial={{ scale: 1 }}
          animate={{ scale: playing ? [1, 0.82, playing.bounce, 0.96, 1] : 1 }}
          transition={
            playing
              ? { duration: playing.duration / 1000, times: [0, 0.12, 0.36, 0.7, 1] }
              : { duration: 0 }
          }
        >
          <path d="M16 28C12 25 3 18 3 11a7.4 7.4 0 0 1 13-5 7.4 7.4 0 0 1 13 5c0 7-9 14-13 17Z" />
        </motion.svg>
      </span>
      {children}
    </button>
  );
}
