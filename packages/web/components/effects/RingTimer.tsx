"use client";

// Interaction inspired by 夏夏的AI灵感 · 环形计时器 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-timer.js
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

export function dialSeconds(angle: number, step: number) {
  const minute = ((angle / (2 * Math.PI) + 1) % 1) * 60;
  return Math.min(60, Math.max(step, minute === 0 ? 60 : Math.round(minute / step) * step)) * 60;
}
type Props = {
  step: number;
  duration: number;
  zh: boolean;
  visible: boolean;
  onFinish?: () => void;
};
export function RingTimer({ zh, step, duration, visible, onFinish }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [seconds, setSeconds] = useState(1500);
  const [deadline, start] = useState<number | null>(null);
  const face = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!visible || deadline === null || !face.current) return;
    const end = deadline;
    let timer: number | undefined;
    let inView = false;
    function tick() {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (!left) {
        window.clearInterval(timer);
        start(null);
        onFinish?.();
      }
    }
    function sync() {
      window.clearInterval(timer);
      if (inView && !document.hidden) {
        timer = window.setInterval(tick, 200);
        tick();
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(face.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.clearInterval(timer);
    };
  }, [visible, deadline, onFinish]);
  const drag = usePointerPreview(
    seconds,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      const angle = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY);
      return dialSeconds(angle, step);
    },
    (s) => {
      start(null);
      setSeconds(s);
    },
  );
  const time = Math.floor(drag.current / 60) + ":" + String(drag.current % 60).padStart(2, "0");
  return (
    <div
      ref={face}
      className="relative grid size-48 place-items-center rounded-full border border-line bg-surface shadow-lg"
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label={zh ? "倒计时" : "Countdown"}
        aria-valuemin={0}
        aria-valuemax={3600}
        aria-valuenow={drag.current}
        aria-valuetext={time}
        {...drag.events}
        className="absolute inset-0 touch-none cursor-pointer rounded-full"
        onKeyDown={(e) => {
          const next = (
            {
              Home: 60,
              End: 3600,
              ArrowLeft: seconds - step * 60,
              ArrowDown: seconds - step * 60,
              ArrowUp: seconds + step * 60,
              ArrowRight: seconds + step * 60,
            } as Record<string, number>
          )[e.key];
          if (next != null) {
            e.preventDefault();
            drag.cancel();
            start(null);
            setSeconds(Math.max(60, Math.min(3600, next)));
          }
        }}
      >
        <svg viewBox="0 0 192 192" className="-rotate-90" aria-hidden>
          {[false, true].map((active) => (
            <circle
              key={String(active)}
              cx="96"
              cy="96"
              r="85"
              stroke={active ? "#15b8a6" : "var(--color-surface-3)"}
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
              pathLength={3600}
              strokeDasharray="3600"
              strokeDashoffset={active ? 3600 - drag.current : 0}
              style={{ transition: "stroke-dashoffset " + (drag.dragging ? 0 : ms) + "ms" }}
            />
          ))}
        </svg>
      </div>
      <div className="pointer-events-none z-10 text-center">
        <div className="font-mono text-3xl">{time}</div>
        <button
          className="pointer-events-auto mt-2 rounded-full bg-surface-3! px-4! py-2!"
          type="button"
          onClick={() => {
            if (deadline !== null) start(null);
            else if (!seconds) setSeconds(1500);
            else start(Date.now() + seconds * 1000);
          }}
        >
          {deadline !== null
            ? zh
              ? "暂停"
              : "Pause"
            : seconds
              ? zh
                ? "开始"
                : "Start"
              : zh
                ? "重置"
                : "Reset"}
        </button>
      </div>
    </div>
  );
}
