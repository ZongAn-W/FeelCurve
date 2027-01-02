"use client";

// Interaction inspired by 夏夏的AI灵感 · 方向揭幕 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/03-rm17-04.js
import { useState, useRef } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function edgeVector(x: number, y: number, travel: number) {
  const distances = [x, 1 - x, y, 1 - y];
  const i = distances.indexOf(Math.min(...distances));
  return ["-" + travel + "%,0", travel + "%,0", "0,-" + travel + "%", "0," + travel + "%"][i];
}
type Props = {
  travel: number;
  duration: number;
  zh: boolean;
  title: string;
  description: string;
  cover: string;
};
export function DirectionalReveal({ zh, travel, duration, title, description, cover }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [open, show] = useState(false);
  const mask = useRef<HTMLSpanElement>(null);
  function reveal(next: boolean, edge = "0,100%") {
    const node = mask.current;
    if (!node) return;
    const outside = "translate(" + edge + ")";
    const inside = "translate(0,0)";
    const from = node.getAnimations().length
      ? getComputedStyle(node).transform
      : next
        ? outside
        : inside;
    node.getAnimations().forEach((a) => a.cancel());
    node.style.transform = next ? inside : outside;
    if (ms && next !== open)
      node.animate([{ transform: from }, { transform: node.style.transform }], {
        duration: ms,
        easing: "ease-out",
      });
    show(next);
  }
  function edge(e: React.PointerEvent) {
    const r = e.currentTarget.getBoundingClientRect();
    return edgeVector((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, travel);
  }

  return (
    <button
      type="button"
      className="relative h-[164px] w-full touch-pan-y overflow-hidden rounded-2xl shadow-lg"
      style={{ background: cover }}
      aria-expanded={open}
      aria-label={title + (open ? " · " + description : zh ? "，显示说明" : ", show caption")}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") reveal(true, edge(e));
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") reveal(false, edge(e));
      }}
      onPointerCancel={() => reveal(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") reveal(false);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) reveal(true);
      }}
      onBlur={() => reveal(false)}
      onClick={() => reveal(!open)}
    >
      <span className="absolute bottom-3 left-4 rounded-full bg-surface px-3 py-1 font-semibold">
        {title}
      </span>
      <span
        ref={mask}
        aria-hidden={!open}
        className="absolute inset-0 flex flex-col justify-center gap-2 bg-surface/95 px-5 text-left"
        style={{ transform: "translate(0,100%)" }}
      >
        <strong className="text-lg">{title}</strong>
        {description}
      </span>
    </button>
  );
}
