"use client";

// Interaction inspired by 夏夏的AI灵感 · 拉绳台灯开关 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/26-switch-lamp.js
import { useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

type Props = {
  threshold: number;
  duration: number;
  zh: boolean;
  onChange?: (lit: boolean) => void;
};
export function PullCordSwitch({ zh, threshold, duration, onChange }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const [on, set] = useState(false);
  function toggle() {
    set(!on);
    onChange?.(!on);
  }
  const drag = usePointerPreview(
    0,
    (e, origin) => Math.min(70, Math.max(0, e.clientY - origin.y)),
    (distance) => {
      if (distance >= threshold) toggle();
    },
  );
  return (
    <div className="relative grid h-[186px] w-full justify-items-center">
      <div
        aria-hidden
        className="absolute top-12 h-32 w-full"
        style={{
          background: "radial-gradient(ellipse at top,#ffbc36aa,transparent 70%)",
          clipPath: "polygon(34% 0,66% 0,93% 100%,7% 100%)",
          opacity: on ? 1 : 0,
          transition: "opacity " + ms + "ms",
        }}
      />
      <div
        className="absolute top-10 size-9 rounded-full border border-line"
        style={{
          background: on ? "#ffcb44" : "#a1a8b4",
          boxShadow: on ? "0 4px 28px #ffb52c" : undefined,
        }}
      />
      <button
        {...drag.events}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={zh ? "拉绳灯" : "Pull cord lamp"}
        className="absolute top-12 flex w-14 touch-none cursor-grab flex-col items-center rounded-full"
        onClick={(e) => {
          if (e.detail === 0) toggle();
        }}
      >
        <span
          className="w-0.5 bg-amber-500"
          style={{
            height: 36 + drag.current,
            transition: "height " + (drag.dragging ? 0 : ms) + "ms",
          }}
        />
        <span
          className={
            "h-7 w-4 rounded-full border border-amber-700 shadow " +
            (drag.current >= threshold
              ? "bg-teal-400"
              : "bg-gradient-to-r from-amber-600 via-yellow-300 to-amber-600")
          }
        />
      </button>
      <div className="pointer-events-none absolute top-0 h-14 w-28 rounded-t-full border border-line bg-gradient-to-r from-indigo-800 via-indigo-400 to-indigo-700 shadow-lg" />
      <span
        className="pointer-events-none absolute bottom-0 text-xs font-semibold"
        style={{ opacity: drag.dragging ? 0 : 1 }}
      >
        {on ? (zh ? "下拉关灯" : "Pull to turn off") : zh ? "下拉开灯" : "Pull to turn on"}
      </span>
    </div>
  );
}
