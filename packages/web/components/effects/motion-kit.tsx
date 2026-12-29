"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;

/** Runs a frame loop only while active and always cancels on cleanup. */
export function useRaf(active: boolean, callback: (delta: number, now: number) => void) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      callbackRef.current(Math.min(64, now - last), now);
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);
}

/** Observes an element relative to a scroll container. */
export function useInView<T extends HTMLElement>(
  root?: RefObject<HTMLElement | null>,
  options: IntersectionObserverInit = { threshold: 0.35 },
) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { root: root?.current ?? null, ...options },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [root, options.threshold, options.rootMargin]);
  return { ref, inView };
}

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

export const buttonBase =
  "inline-flex items-center justify-center rounded-full border border-line bg-surface-2 px-4 py-2 font-medium text-ink transition-colors hover:bg-surface-3";

export type IconName =
  | "check"
  | "copy"
  | "upload"
  | "cart"
  | "arrow"
  | "plus"
  | "close"
  | "menu"
  | "trash"
  | "play"
  | "pause";

/** Small stroke icons shared by the batch demos. */
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    check: <path d="m5 12 4.5 4.5L19 7" />,
    copy: (
      <>
        <rect x="8" y="8" width="11" height="12" rx="2" />
        <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V4m0 0L7 9m5-5 5 5" />
        <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
      </>
    ),
    cart: (
      <>
        <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6" />
        <circle cx="10" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
      </>
    ),
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    trash: (
      <>
        <path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13" />
        <path d="M10 11v6m4-6v6" />
      </>
    ),
    play: <path d="m8 5 11 7-11 7Z" />,
    pause: <path d="M8 5v14M16 5v14" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0"
    >
      {paths[name]}
    </svg>
  );
}

export function useTimedFlag(durationMs: number) {
  const [on, setOn] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current);
    },
    [],
  );
  const start = () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    setOn(true);
    timer.current = window.setTimeout(() => setOn(false), durationMs);
  };
  const stop = () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
    setOn(false);
  };
  return { on, start, stop };
}
