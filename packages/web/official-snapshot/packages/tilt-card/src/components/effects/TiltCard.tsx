"use client";

import { motion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { TILT } from "../../content/effects/tilt-card/constants";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function tiltAxis(position: number, length: number) {
  return length > 0 ? Math.max(-1, Math.min(1, (2 * position) / length - 1)) : 0;
}

type TiltCardProps = Partial<typeof TILT> & {
  label: string;
  children: ReactNode;
  foreground: ReactNode;
  className?: string;
};

const directions: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  Enter: [0.8, -0.7],
  " ": [0.8, -0.7],
};

export function TiltCard({
  label,
  children,
  foreground,
  className,
  angle = TILT.angle,
  perspective = TILT.perspective,
  depth = TILT.depth,
  stiffness = TILT.stiffness,
  damping = TILT.damping,
}: TiltCardProps) {
  const reduced = useReducedMotion();
  const keys = useRef(new Set<string>());
  const x = useSpring(0, { stiffness, damping });
  const y = useSpring(0, { stiffness, damping });
  const rotateX = useTransform(y, [-1, 1], [angle, -angle]);
  const rotateY = useTransform(x, [-1, 1], [-angle, angle]);

  useEffect(() => {
    const clear = () => {
      keys.current.clear();
      x.jump(0);
      y.jump(0);
    };
    if (reduced) clear();
    window.addEventListener("blur", clear);
    return () => window.removeEventListener("blur", clear);
  }, [reduced, x, y]);

  function followKeys() {
    let horizontal = 0;
    let vertical = 0;
    for (const key of keys.current) {
      horizontal += directions[key][0];
      vertical += directions[key][1];
    }
    x.set(Math.max(-1, Math.min(1, horizontal)));
    y.set(Math.max(-1, Math.min(1, vertical)));
  }

  function follow(event: PointerEvent<HTMLButtonElement>) {
    if (reduced || !event.isPrimary || keys.current.size) return;
    // Measure the fixed hit area, never the projected face.
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(tiltAxis(event.clientX - rect.left, rect.width));
    y.set(tiltAxis(event.clientY - rect.top, rect.height));
  }

  function reset() {
    if (!keys.current.size) {
      x.set(0);
      y.set(0);
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      className={className}
      data-demo="tilt-card"
      style={{ perspective, touchAction: "pan-y" }}
      onPointerEnter={follow}
      onPointerDown={follow}
      onPointerMove={follow}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") reset();
      }}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onBlur={() => {
        keys.current.clear();
        reset();
      }}
      onKeyDown={(event) => {
        if (!Object.hasOwn(directions, event.key) || reduced) return;
        event.preventDefault();
        if (event.repeat) return;
        keys.current.add(event.key);
        followKeys();
      }}
      onKeyUp={(event) => {
        if (keys.current.delete(event.key)) followKeys();
      }}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none relative block h-full w-full rounded-[inherit] shadow-xl"
        style={{
          transformStyle: "preserve-3d",
          rotateX: reduced ? 0 : rotateX,
          rotateY: reduced ? 0 : rotateY,
        }}
      >
        <span className="absolute inset-0 overflow-hidden rounded-[inherit]">{children}</span>
        <span
          className="absolute inset-0"
          style={{ transform: `translateZ(${depth}px) scale(${1 - depth / perspective})` }}
        >
          {foreground}
        </span>
      </motion.span>
    </button>
  );
}
