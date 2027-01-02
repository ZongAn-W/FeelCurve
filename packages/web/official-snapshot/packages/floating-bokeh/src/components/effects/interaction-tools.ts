"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

import { clamp, useInView, useRaf } from "./motion-kit";
export { clamp };

export const center: CSSProperties = { display: "grid", placeItems: "center" };
export const fill: CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
};
export const row: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
};
export const panel: CSSProperties = {
  background: "var(--demo-panel, var(--color-surface, #252932))",
  border: "1px solid var(--color-line, #818ca340)",
  borderRadius: 18,
  boxShadow: "0 8px 20px #11182712",
  position: "relative",
};
export const frame: CSSProperties = {
  ...panel,
  ...center,
  width: "100%",
  height: 156,
  overflow: "hidden",
  isolation: "isolate",
};
export const keycap: CSSProperties = {
  ...panel,
  ...center,
  minWidth: 44,
  minHeight: 44,
  borderRadius: 13,
  padding: 8,
  cursor: "pointer",
};
export const accent = "#6852dc";
export const spring = "cubic-bezier(.25,1.48,.45,1)";

// Three layers of mountains, a sun and a two-tone sky. Each image can also
// be positioned as a tile within a larger, continuous illustration.
export function landscape(i: number) {
  // Fixed gradients work both as full covers and as individually positioned strips.
  if (i === 3)
    return "radial-gradient(circle at 34% 29%,#fff3b4 0 7%,transparent 7.4%),radial-gradient(ellipse at 75% 130%,#103748 0 50%,transparent 50.5%),radial-gradient(ellipse at 10% 116%,#057674 0 48%,transparent 48.5%),linear-gradient(#5163a9,#ffad88 65%,#318589 65%)";
  if (i === 4)
    return "radial-gradient(circle at 78% 34%,#ffdb80 0 12%,transparent 12.3%),repeating-radial-gradient(ellipse at 8% 140%,#ae4044 0 14%,#ea784e 14.3% 21%,#f4a854 21.3% 29%,#9e345b 29.3% 38%)";
  if (i === 5)
    return "radial-gradient(circle at 32% 47%,#fbca88 0 4%,transparent 4.4%),radial-gradient(circle at 65% 31%,#d4f6ff 0 6%,transparent 6.4%),linear-gradient(170deg,transparent 60%,#313476 60.5% 67%,transparent 67.5%),repeating-radial-gradient(ellipse at 65% 157%,#21265e 0 10%,#4a4aa4 10.5% 16%,#5089c8 16.5% 21%,#86d2d8 21.5% 23%)";
  const [sky, haze, far, near] = [
    ["#505cae", "#ffb898", "#95568b", "#413364"],
    ["#087a99", "#a4edd3", "#318e89", "#12485c"],
    ["#ce5755", "#ffdc85", "#db8147", "#853d54"],
  ][((i % 3) + 3) % 3];
  return (
    "radial-gradient(circle at 65% 33%, #fff5c4 0 9%, transparent 9.5%)," +
    "linear-gradient(153deg,transparent 61%," +
    near +
    " 61.4%)," +
    "linear-gradient(32deg," +
    far +
    " 35%,transparent 35.4%)," +
    "linear-gradient(161deg, transparent 51%," +
    far +
    " 51.4%)," +
    "linear-gradient(" +
    sky +
    "," +
    haze +
    " 72%)"
  );
}

export function play(node: Element | null, keyframes: Keyframe[], ms: number, delay = 0) {
  if (!node) return;
  node.getAnimations().forEach((a) => a.cancel());
  if (ms) node.animate(keyframes, { duration: ms, delay, easing: "ease-out", fill: "backwards" });
}

// Track displacement relative to a stable hit area. A canceled pointer never commits.
export function useDrag(
  onRelease: (x: number, y: number, canceled: boolean) => void,
  vertical = false,
) {
  const origin = useRef<{ x: number; y: number; id: number } | null>(null);
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  function finish(e?: PointerEvent<HTMLButtonElement>) {
    const start = origin.current;
    if (!start || (e && start.id !== e.pointerId)) return;
    origin.current = null;
    setOffset(null);
    onRelease(e ? e.clientX - start.x : 0, e ? e.clientY - start.y : 0, !e);
  }
  return {
    offset,
    handlers: {
      onPointerDown(e: PointerEvent<HTMLButtonElement>) {
        if (!e.isPrimary || e.button !== 0 || origin.current) return;
        e.currentTarget.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        origin.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        setOffset({ x: 0, y: 0 });
      },
      onPointerMove(e: PointerEvent<HTMLButtonElement>) {
        const start = origin.current;
        if (start?.id === e.pointerId)
          setOffset({ x: e.clientX - start.x, y: e.clientY - start.y });
      },
      onPointerUp: finish,
      onLostPointerCapture: () => finish(),
      onPointerCancel: () => finish(),
      onBlur: () => finish(),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === "Escape") finish();
      },
      style: {
        ...frame,
        touchAction: vertical ? "none" : "pan-y",
        userSelect: "none",
        cursor: offset ? "grabbing" : "grab",
      } as CSSProperties,
    },
  };
}

// Accumulate only visible time so the animation resumes at the same phase.
export function useClock(running = true, ramp = 0) {
  const { ref, inView } = useInView<HTMLButtonElement>(undefined, { threshold: 0 });
  const [time, setTime] = useState(0);
  const [braking, setBraking] = useState(false);
  const speed = useRef(0);
  const reduced = useReducedMotion();
  useRaf(inView && !reduced && (running || braking), (dt) => {
    speed.current = ramp ? clamp(speed.current + (running ? dt : -dt) / ramp, 0, 1) : 1;
    const elapsed = dt * speed.current;
    if (elapsed) setTime((t) => t + elapsed);
    if (ramp) setBraking(speed.current > 0);
  });
  return { ref, time, reduced };
}
