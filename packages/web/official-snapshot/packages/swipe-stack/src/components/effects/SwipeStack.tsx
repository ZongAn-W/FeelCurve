"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  SWIPE,
  SWIPE_EXIT_MS,
  SWIPE_SPRING,
  SWIPE_WINDOW_MS,
} from "../../content/effects/swipe-stack/constants";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Sample = { x: number; time: number };

export function swipeDirection(
  delta: number,
  samples: Sample[],
  distance: number,
  velocity: number,
) {
  if (Math.abs(delta) >= distance) return Math.sign(delta);
  const end = samples.at(-1);
  if (!end || Math.abs(delta) < 8) return 0;
  const start = samples.find((sample) => end.time - sample.time <= SWIPE_WINDOW_MS);
  if (!start || end.time <= start.time) return 0;
  const speed = ((end.x - start.x) * 1000) / (end.time - start.time);
  return Math.abs(speed) >= velocity && speed * delta > 0 ? Math.sign(delta) : 0;
}

type SwipeStackProps = Partial<typeof SWIPE> & {
  cards: { label: string; content: ReactNode }[];
  label: string;
  className?: string;
  onChange?: (index: number) => void;
};

export function SwipeStack({
  cards,
  label,
  className,
  onChange,
  angle = SWIPE.angle,
  gap = SWIPE.gap,
  scale = SWIPE.scale,
  distance = SWIPE.distance,
  velocity = SWIPE.velocity,
  damping = SWIPE.damping,
}: SwipeStackProps) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const drag = useRef<{
    id: number;
    start: number;
    scale: number;
    offset: number;
    samples: Sample[];
  } | null>(null);
  const finishExit = useRef<(() => void) | null>(null);
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-distance, distance], [-angle, angle]);
  const progress = useTransform(x, [-distance, 0, distance], [1, 0, 1]);
  const nextScale = useTransform(progress, [0, 1], [scale, 1]);
  const lastScale = useTransform(progress, [0, 1], [scale ** 2, scale]);
  const nextY = useTransform(progress, [0, 1], [gap, 0]);
  const lastY = useTransform(progress, [0, 1], [gap * 2, gap]);

  useEffect(() => {
    if (reduced) {
      if (drag.current) drag.current.offset = 0;
      x.jump(0);
      finishExit.current?.();
    }
    return () => x.stop();
  }, [x, reduced]);

  function settle(direction: number, width: number) {
    if (finishExit.current) return;
    if (!direction) {
      if (!reduced) animate(x, 0, { type: "spring", stiffness: SWIPE_SPRING, damping });
      return;
    }
    function advance() {
      if (finishExit.current !== advance) return;
      finishExit.current = null;
      const next = (index + 1) % cards.length;
      x.jump(0);
      setIndex(next);
      onChange?.(next);
    }
    finishExit.current = advance;
    if (reduced) {
      advance();
      return;
    }
    animate(x, direction * Math.max(width * 1.65, Math.abs(x.get()) + width), {
      ease: "easeOut",
      duration: SWIPE_EXIT_MS / 1000,
      onComplete: advance,
    });
  }

  function begin(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || finishExit.current || drag.current) return;
    const button = event.currentTarget;
    const layoutScale = button.getBoundingClientRect().width / button.offsetWidth;
    if (!Number.isFinite(layoutScale) || layoutScale <= 0) return;
    try {
      button.setPointerCapture(event.pointerId);
    } catch {
      return;
    }
    const start = event.clientX;
    drag.current = {
      id: event.pointerId,
      start,
      scale: layoutScale,
      offset: x.get(),
      samples: [{ x: 0, time: event.timeStamp }],
    };
    dragged.current = false;
    x.stop();
  }

  function track(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || event.pointerId !== active.id) return;
    const delta = (event.clientX - active.start) / active.scale;
    if (Math.abs(delta) >= 5) dragged.current = true;
    active.samples = active.samples.filter(
      ({ time }) => event.timeStamp - time <= SWIPE_WINDOW_MS,
    );
    active.samples.push({ x: delta, time: event.timeStamp });
    if (!reduced) x.set(active.offset + delta);
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || event.pointerId !== active.id) return;
    track(event);
    drag.current = null;
    const direction = swipeDirection(
      (event.clientX - active.start) / active.scale,
      active.samples,
      distance,
      velocity,
    );
    settle(direction, event.currentTarget.clientWidth);
  }

  function cancel(pointerId?: number) {
    if (!drag.current || (pointerId !== undefined && pointerId !== drag.current.id)) return;
    drag.current = null;
    dragged.current = true;
    settle(0, 0);
  }

  useEffect(() => {
    const interrupt = () => {
      if (!drag.current) return;
      drag.current = null;
      dragged.current = true;
      x.jump(0);
    };
    window.addEventListener("blur", interrupt);
    return () => window.removeEventListener("blur", interrupt);
  }, [x]);

  if (!cards.length) return null;
  const current = index % cards.length;
  const layers = [
    { x, rotate },
    { y: nextY, scale: nextScale },
    { y: lastY, scale: lastScale },
  ];
  return (
    <div
      data-demo="swipe-stack"
      className="flex w-full flex-col items-center overflow-clip py-6"
    >
      <button
        type="button"
        className={className}
        style={{ touchAction: "pan-y", marginBottom: gap * 2 }}
        aria-label={label}
        onPointerDown={begin}
        onPointerMove={track}
        onPointerUp={release}
        onPointerCancel={(event) => cancel(event.pointerId)}
        onLostPointerCapture={(event) => cancel(event.pointerId)}
        onBlur={() => cancel()}
        onClick={(event) => {
          if (!drag.current && (!event.detail || !dragged.current))
            settle(1, event.currentTarget.clientWidth);
        }}
        onKeyDown={(event) => {
          if (event.repeat && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            return;
          }
          if (event.key === "Escape") cancel();
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          if (!event.repeat && !drag.current) {
            settle(event.key === "ArrowLeft" ? -1 : 1, event.currentTarget.clientWidth);
          }
        }}
      >
        {layers.slice(0, cards.length).map((layer, i) => {
          const card = cards[(current + i) % cards.length];
          return (
            <motion.span
              aria-hidden
              key={i}
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] border border-line bg-surface shadow-lg"
              style={{ ...layer, zIndex: 3 - i, originY: 1 }}
            >
              {card.content}
            </motion.span>
          );
        })}
      </button>
      <span role="status" aria-atomic="true" className="sr-only">
        {cards[current].label} ({current + 1}/{cards.length})
      </span>
    </div>
  );
}
