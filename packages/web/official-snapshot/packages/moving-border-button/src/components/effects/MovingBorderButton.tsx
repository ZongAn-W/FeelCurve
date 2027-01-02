"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Props = { zh: boolean; speed: number; thickness: number; corner: number };

export function MovingBorderButton({ zh, speed, thickness, corner }: Props) {
  const reduced = useReducedMotion();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const active = hover || focus;
  const running = active && visible && !reduced;
  const beam = "conic-gradient(from 51deg, transparent 0deg 185deg, #6353f9 252deg, #709aff 299deg, #80f7ff 332deg, #fff 352deg, transparent 360deg)";
  return (
    <button
      type="button"
      className="group relative isolate w-full overflow-hidden focus-visible:outline-none motion-safe:transition-transform motion-safe:active:scale-[.97]"
      style={{
        borderRadius: corner,
        padding: thickness,
        background: "#465276",
        boxShadow: active
          ? "0 0 30px -7px #5c7fffaa, 0 6px 16px -8px #0009"
          : "0 0 22px -10px #6384ff88, 0 6px 14px -8px #0008",
      }}
      onPointerEnter={(event) => setHover(event.pointerType !== "touch")}
      onPointerLeave={() => setHover(false)}
      onPointerCancel={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        setClicks((value) => value + 1);
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[150%]"
        style={{
          background: beam,
          animation: `fc-border-orbit ${speed}s linear infinite`,
          animationPlayState: running ? "running" : "paused",
          opacity: active ? 1 : .88,
          transition: reduced ? "none" : "opacity 180ms ease",
        }}
      />
      <span
        className="relative flex h-14 items-center justify-center gap-2.5 text-[15px] font-semibold text-white group-focus-visible:outline-2 group-focus-visible:-outline-offset-4 group-focus-visible:outline-white"
        style={{
          borderRadius: Math.max(0, corner - thickness),
          background: "linear-gradient(180deg, #242d50, #10162d)",
          boxShadow: "inset 0 1px 0 #ffffff24",
        }}
      >
        <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="#a3edff"
          style={{ transform: `rotate(${clicks * 90}deg)`, transition: reduced ? "none" : "transform 360ms cubic-bezier(.2,.85,.3,1.3)" }}>
          <path d="M12 0C13 9 15 11 24 12C15 13 13 15 12 24C11 15 9 13 0 12C9 11 11 9 12 0Z"/>
          <circle cx="20" cy="4" r="2" fill="white"/>
        </svg>
        <span aria-live="polite">
          {clicks ? (zh ? `已触发 ${clicks} 次` : `Pressed × ${clicks}`) : zh ? "试试流光" : "Try the glow"}
        </span>
      </span>
      <style>{`@keyframes fc-border-orbit {
        from { transform: translate(-50%, -50%) rotate(0deg); }
        to { transform: translate(-50%, -50%) rotate(360deg); }
      }`}</style>
    </button>
  );
}
