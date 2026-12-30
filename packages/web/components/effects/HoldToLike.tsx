"use client";
import { useState, useEffect, useRef } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { play } from "./interaction-tools";
import { Key } from "./control-parts";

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
  useEffect(() => {
    if (count)
      play(
        heart.current,
        [{ transform: "scale(.84)" }, { transform: "scale(1.18)" }, { transform: "none" }],
        ms,
      );
  }, [count, ms]);
  return (
    <Key
      style={{ width: 156, height: 128, touchAction: "none", userSelect: "none" }}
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
      <span ref={heart} style={{ fontSize: 42, color: "#ed4674", lineHeight: 1 }}>
        ♥
      </span>
      <output>{count}</output>
      {zh ? "按住连赞" : "Hold to like"}
    </Key>
  );
}
