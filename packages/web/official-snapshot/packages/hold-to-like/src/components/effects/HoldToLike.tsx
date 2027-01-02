"use client";
import { useId, useState, useEffect, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { play } from "./interaction-tools";

export function HoldToLike({
  zh,
  interval,
  duration,
}: {
  zh: boolean;
  interval: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [count, set] = useState(0),
    [held, press] = useState(false);
  const heart = useRef<HTMLSpanElement>(null);
  const burst = useRef<HTMLSpanElement>(null);
  const lastPulse = useRef(0);
  const gradient = useId();
  const active = useRef(false);
  function begin() {
    if (active.current) return;
    active.current = true;
    set((v) => v + 1);
    press(true);
  }
  function stop() {
    active.current = false;
    press(false);
  }
  useEffect(() => {
    if (!held) return;
    const timer = window.setInterval(() => set((v) => v + 1), interval);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("blur", stop);
      window.clearInterval(timer);
    };
  }, [held, interval]);
  // Keep each rising heart alive through its flight, even on the fastest repeat setting.
  useEffect(() => {
    if (count === lastPulse.current) return;
    lastPulse.current = count;
    if (!ms) return;
    const dx = [-43, 26, -17, 54, 7, -32, 42, -7][count % 8];
    const flight = burst.current!.children[count % 16];
    play(
      flight,
      [
        { transform: "translateY(0) scale(.45)", opacity: 0 },
        { transform: `translate(${dx * 0.4}px,-20px) scale(1.12)`, opacity: 1, offset: 0.28 },
        { transform: `translate(${dx}px,-54px) scale(.64) rotate(${dx * 0.8}deg)`, opacity: 0 },
      ],
      ms,
    );
    play(
      heart.current,
      [{ transform: "scale(.85)" }, { transform: "scale(1.11)", offset: 0.44 }, { transform: "none" }],
      Math.min(ms, interval),
    );
  }, [count, ms, interval]);
  const shape = "M32 55C23 48 4 37 4 21C4 5 24 1 32 15C40 1 60 5 60 21C60 37 41 48 32 55Z";
  return (
    <button
      type="button"
      className="relative flex h-[172px] w-[184px] touch-none flex-col items-center justify-center gap-1 rounded-[32px] select-none focus-visible:outline-2"
      aria-label={zh ? "按住连赞" : "Hold to like"}
      aria-pressed={held}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        begin();
      }}
      onPointerUp={stop}
      onLostPointerCapture={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onKeyDown={(e) => {
        if (e.key === "Escape") stop();
        if (["Enter", " "].includes(e.key)) {
          e.preventDefault();
          if (!e.repeat) begin();
        }
      }}
      onKeyUp={(e) => {
        if (["Enter", " "].includes(e.key)) stop();
      }}
      onClick={(e) => {
        if (!e.detail && !held) set((v) => v + 1);
      }}
    >
      <span
        aria-hidden
        className="relative grid size-[104px] place-items-center rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 30%,var(--demo-panel,#512639),var(--demo-inset,#241b25))",
          boxShadow: held
            ? "inset 0 3px 9px #62082466,0 0 0 3px #fe568c,0 0 24px #fb50786b"
            : "inset 0 1px 2px #ffc9dd99,0 4px 0 #a4355d60,0 10px 22px #5c08222b",
          transform: held && ms ? "translateY(3px)" : "none",
          transition: "transform " + Math.min(ms, 100) + "ms",
        }}
      >
        <span ref={heart} className="size-[68%]">
          <svg
            viewBox="0 0 64 64"
            className="size-full overflow-visible"
            style={{ filter: "drop-shadow(0 4px 3px #9f093368)" }}
          >
            <defs>
              <radialGradient id={gradient} cx=".34" cy=".2" r=".86">
                <stop stopColor="#ffa8c2" />
                <stop offset=".47" stopColor="#ff477b" />
                <stop offset=".85" stopColor="#e92256" />
                <stop offset="1" stopColor="#ae104d" />
              </radialGradient>
            </defs>
            <path d={shape} fill={`url(#${gradient})`} />
            <path
              d="M11 22Q11 15 18 14"
              stroke="#fff"
              opacity=".8"
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </span>
        <span ref={burst} className="pointer-events-none absolute top-5 left-1/2 w-6">
          {Array.from({ length: 16 }, (_, i) => (
            <svg
              key={i}
              className="absolute -left-2 size-[18px] opacity-0"
              viewBox="0 0 64 64"
              fill={["#ff6b9e", "#ff9752", "#f33e6a"][i % 3]}
            >
              <path d={shape} />
            </svg>
          ))}
        </span>
      </span>
      <output aria-live="off" className="mt-1 text-xl font-bold leading-tight tabular-nums">
        {count}
      </output>
      <span className="text-xs text-muted">{zh ? "按住连赞" : "Hold to like"}</span>
    </button>
  );
}
