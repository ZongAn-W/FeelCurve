"use client";

import { motion, useSpring, useTransform } from "motion/react";
import { useId, type PointerEvent } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import styles from "./HomeHero.module.css";

const WIDTH = 560;
const HEIGHT = 196;
const INSET = 16;
const TARGET = 76;
const STEPS = 160;

// A spring released at rest. Each successive peak is about half as high.
const samples = Array.from({ length: STEPS + 1 }, (_, index) => {
  const t = index / STEPS;
  const phase = t * Math.PI * 5.5;
  const decay = 0.22;
  const displacement =
    Math.exp(-decay * phase) * (Math.cos(phase) + decay * Math.sin(phase));
  return {
    x: INSET + t * (WIDTH - 2 * INSET),
    y: TARGET + 96 * displacement,
    weight: Math.sin(Math.PI * t),
  };
});

function trace(center: number, lift: number) {
  return samples.map(({ x, y, weight }, i) => {
    // Keep the endpoints anchored as the pointer bends the nearby arc.
    const distance = (x - center) / 47;
    const offset = lift * weight * Math.exp(-distance * distance);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${(y + offset).toFixed(2)}`;
  }).join(" ");
}

const restingPath = trace(0, 0);
const end = samples[STEPS];

export function HeroCurve() {
  const gradient = useId();
  const reduced = useReducedMotion();
  const center = useSpring(WIDTH / 2, { stiffness: 480, damping: 36 });
  const lift = useSpring(0, { stiffness: 310, damping: 13 });
  const path = useTransform(() => trace(center.get(), lift.get()));

  function bend(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * WIDTH;
    const y = ((event.clientY - rect.top) / rect.height) * HEIGHT;
    const index = Math.round(((x - INSET) / (WIDTH - 2 * INSET)) * STEPS);
    const sample = samples[Math.max(0, Math.min(index, STEPS))];
    center.set(x);
    lift.set(Math.min(38, Math.max(-38, (y - sample.y) * 0.78)));
  }

  function release() {
    lift.set(0);
  }

  return (
    <svg
      className={styles.signature}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="none"
      aria-hidden="true"
      onPointerMove={reduced ? undefined : bend}
      onPointerDown={reduced ? undefined : bend}
      onPointerLeave={release}
      onPointerCancel={release}
      onPointerUp={release}
    >
      <defs>
        <linearGradient id={gradient}>
          <stop stopColor="currentColor" stopOpacity=".45" />
          <stop offset=".2" stopColor="currentColor" />
          <stop offset="1" stopColor="#555cff" />
        </linearGradient>
      </defs>
      <path d={`M${INSET} ${TARGET}H${end.x}`} stroke="currentColor" strokeOpacity=".26" strokeDasharray="2 6" />
      <motion.path
        className={styles.trace}
        d={reduced ? restingPath : path}
        stroke={`url(#${gradient})`}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
      />
      <g className={styles.tip} fill="#555cff">
        <circle cx={end.x} cy={end.y} r="15" opacity=".17" />
        <circle cx={end.x} cy={end.y} r="8" />
      </g>
    </svg>
  );
}
