"use client";

// Interaction inspired by 夏夏的AI灵感 · 环形计时器 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/32-glow-timer.js
import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

export function dialSeconds(angle: number, step: number) {
  const minute = ((angle / (2 * Math.PI) + 1) % 1) * 60;
  return Math.min(60, Math.max(step, minute === 0 ? 60 : Math.round(minute / step) * step)) * 60;
}
export function remainingMs(end: number, now: number) {
  return Math.max(0, Math.ceil(end - now));
}

function dialPoint(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  const dx = e.clientX - r.left - r.width / 2;
  const dy = r.top + r.height / 2 - e.clientY;
  if (Math.hypot(dx, dy) < r.width * 0.28) return null;
  return Math.atan2(Math.abs(dx) < 1 ? 0 : dx, dy);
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

  const [remaining, setRemaining] = useState(1_500_000);
  const seconds = Math.ceil(remaining / 1000);
  const lastDial = useRef(seconds);
  const [deadline, start] = useState<number | null>(null);
  const gradient = useId();
  const face = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!visible || deadline === null || !face.current) return;
    const end = deadline;
    let timer: number | undefined;
    let inView = false;
    let finished = false;
    function tick() {
      const left = remainingMs(end, performance.now());
      setRemaining(left);
      if (left) {
        // Wake at the next change of the displayed second, including after a pause.
        timer = window.setTimeout(tick, left % 1000 || 1000);
      } else {
        finished = true;
        start(null);
        onFinish?.();
      }
    }
    function sync() {
      window.clearTimeout(timer);
      if (!finished && inView && !document.hidden) tick();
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
      window.clearTimeout(timer);
    };
  }, [visible, deadline, onFinish]);
  const drag = usePointerPreview(
    seconds,
    (e) => {
      const angle = dialPoint(e);
      if (angle !== null) lastDial.current = dialSeconds(angle, step);
      return lastDial.current;
    },
    (s) => {
      start(null);
      setRemaining(s * 1000);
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
        onPointerDown={(e) => {
          if (dialPoint(e) !== null) drag.events.onPointerDown(e);
        }}
        className="absolute inset-0 touch-none cursor-pointer rounded-full outline-offset-2 focus-visible:outline-2"
        onKeyDown={(e) => {
          const next = (
            {
              Home: step * 60,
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
            setRemaining(Math.max(step * 60, Math.min(3600, next)) * 1000);
          }
        }}
      >
        <svg viewBox="0 0 192 192" className="-rotate-90" aria-hidden>
          <defs>
            <linearGradient id={gradient} x1="0" x2="1" y1="0" y2="1">
              <stop stopColor="#0877bb" />
              <stop offset="1" stopColor="#17d6ac" />
            </linearGradient>
          </defs>
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={i % 5 === 0 ? "M96 22v6" : "M96 22v2.5"}
              transform={"rotate(" + i * 6 + " 96 96)"}
              stroke="currentColor"
              strokeWidth={i % 5 ? 1 : 2}
              opacity={i % 5 ? 0.19 : 0.58}
            />
          ))}
          {[false, true].map((active) => (
            <circle
              key={String(active)}
              cx="96"
              cy="96"
              r="85"
              stroke={active ? "url(#" + gradient + ")" : "var(--color-surface-3)"}
              strokeWidth="10"
              fill="none"
              strokeLinecap={active && !drag.current ? "butt" : "round"}
              pathLength={3600}
              strokeDasharray="3600"
              strokeDashoffset={active ? 3600 - drag.current : 0}
              style={{ transition: "stroke-dashoffset " + (drag.dragging ? 0 : ms) + "ms" }}
            />
          ))}
          <g style={{
            transform: "rotate(" + drag.current / 10 + "deg)",
            transformOrigin: "96px 96px",
            transition: "transform " + (drag.dragging ? 0 : ms) + "ms",
          }}>
            <circle cx="181" cy="96" r="7" fill="white" stroke="#0ea6a2" strokeWidth="3" />
          </g>
        </svg>
      </div>
      <div className="pointer-events-none z-10 text-center">
        <div className="font-mono text-[31px] leading-9 font-semibold tracking-tight tabular-nums">{time}</div>
        <button
          className="pointer-events-auto mx-auto mt-2 flex h-9 min-w-21 items-center justify-center gap-1.5 rounded-full bg-teal-700! px-3! text-[13px]! font-medium text-white! shadow-sm hover:bg-teal-800! focus-visible:outline-2"
          type="button"
          onKeyDown={(e) => {
            if (e.repeat && e.key === "Enter") e.preventDefault();
          }}
          onClick={() => {
            drag.cancel();
            if (deadline !== null) {
              const left = remainingMs(deadline, performance.now());
              start(null);
              setRemaining(left);
              if (!left) onFinish?.();
            } else if (!seconds) setRemaining(1_500_000);
            else start(performance.now() + remaining);
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
            {deadline !== null ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> :
              seconds ? <path d="M2 1L11 6 2 11Z" /> :
              <path d="M2 2v3h3M2 5a4.5 4.5 0 1 1 .5 3" fill="none" stroke="currentColor" strokeWidth="1.5" />}
          </svg>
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
