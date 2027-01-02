"use client";

// Interaction inspired by 夏夏的AI灵感 · 全息通行证 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/21-diffuse-pass.js
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

type Props = { shine: number; duration: number; zh: boolean; title: string };
export function HolographicCard({ zh, shine, duration, title }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [x, set] = useState(50);
  const update = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    set(Math.min(100, Math.max(0, (100 * (e.clientX - r.left)) / r.width)));
  };
  return (
    <button
      className="relative h-[176px] w-[216px] touch-pan-y overflow-hidden rounded-2xl border! border-line! bg-surface! p-5! text-left shadow-lg"
      type="button"
      aria-label={title + (zh ? "，左右移动反光" : ", move reflection left or right")}
      onPointerMove={update}
      onPointerLeave={() => set(50)}
      onPointerCancel={() => set(50)}
      onBlur={() => set(50)}
      onClick={() => set(x >= 75 ? 25 : 80)}
      onKeyDown={(e) => {
        if (e.key === "Escape") set(50);
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          set(Math.max(0, Math.min(100, x + (e.key === "ArrowLeft" ? -10 : 10))));
        }
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(120deg,transparent 0 3px,#9992 3px 4px),linear-gradient(112deg,transparent 24%,#ffb48c,#64f7e3,#bc94ff,transparent 76%)",
          backgroundSize: "auto, 200% 100%",
          backgroundPosition: "center," + x + "% center",
          opacity: shine / 100,
          transition: "background-position " + ms + "ms",
        }}
      />
      <div
        className="relative mb-4 grid size-20 place-items-center rounded-full border-2 border-white/60 shadow-inner"
        style={{
          background: "conic-gradient(#fb8ec4,#ffda9c,#6ef1c9,#77a4ff,#fb8ec4)",
          transform: "rotate(" + (x - 50) * -2 + "deg)",
          transition: "transform " + ms + "ms",
        }}
      >
        <span className="size-10 rounded-full border-4 border-white/60 bg-surface/70 shadow-lg" />
      </div>
      <strong className="relative text-lg tracking-tight">{title}</strong>
      <div className="relative mt-1 h-2 w-24 bg-[repeating-linear-gradient(90deg,currentColor_0_2px,transparent_2px_5px)]" />
    </button>
  );
}
