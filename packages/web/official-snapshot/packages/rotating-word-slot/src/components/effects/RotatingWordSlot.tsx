"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing, useInView } from "./motion-kit";

type Props = { zh: boolean; holdMs: number; slideMs: number; count: number };

export function RotatingWordSlot({ zh, holdMs, slideMs, count }: Props) {
  const reduced = useReducedMotion();
  const words = (zh ? ["滑动", "旋转", "弹跳", "翻转"] : ["Slide", "Spin", "Bounce", "Flip"]).slice(0, count);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [sliding, setSliding] = useState(false);
  const { ref, inView } = useInView<HTMLDivElement>(undefined, { threshold: 0.2 });
  const active = words[index % words.length];
  const next = words[(index + 1) % words.length];
  const rotating = !paused && !hover && !hidden && inView;
  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  useEffect(() => {
    if (words.length <= 1) return;
    if (reduced) {
      if (!rotating) return;
      const timer = window.setTimeout(() => setIndex((value) => (value + 1) % words.length), holdMs);
      return () => window.clearTimeout(timer);
    }
    if (sliding || !rotating) return;
    const timer = window.setTimeout(() => setSliding(true), holdMs);
    return () => window.clearTimeout(timer);
  }, [rotating, sliding, holdMs, words.length, reduced, index]);
  useEffect(() => {
    if (!sliding) return;
    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % words.length);
      setSliding(false);
    }, slideMs);
    return () => window.clearTimeout(timer);
  }, [sliding, slideMs, words.length]);
  return (
    <div ref={ref} className="flex w-full flex-col items-center gap-3 py-7">
      <button
        type="button"
        aria-pressed={paused}
        aria-label={zh ? "轮换词槽，点按暂停或继续" : "Rotating word slot. Press to pause or resume"}
        className={`relative overflow-hidden rounded-lg px-2 text-[30px] font-bold leading-none outline-none ${focusRing}`}
        style={{ width: 208, maxWidth: "100%", height: 78, fontSize: 44, fontWeight: 600, background: "#b9afff", color: "#27194b", transform: "rotate(-4deg)" }}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onClick={() => setPaused((value) => !value)}
      >
        <span aria-hidden className="block h-full w-full">
          <span
            className="block w-full"
            style={{
              transform: `translateY(${sliding && !reduced ? "-50%" : "0%"})`,
              transition: sliding && !reduced ? `transform ${slideMs}ms cubic-bezier(.4,0,.2,1)` : "none",
            }}
          >
            <span className="flex h-[78px] w-full items-center justify-center whitespace-nowrap">{active}</span>
            <span className="flex h-[78px] w-full items-center justify-center whitespace-nowrap">{next}</span>
          </span>
        </span>
      </button>
      <span className="h-4 text-xs text-muted">{paused && (zh ? "已暂停" : "Paused")}</span>
      <span role="status" aria-live="polite" className="sr-only">{active}</span>
    </div>
  );
}
