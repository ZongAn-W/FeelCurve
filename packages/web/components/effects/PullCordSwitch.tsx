"use client";

// Interaction inspired by 夏夏的AI灵感 · 拉绳台灯开关 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/26-switch-lamp.js
import { useRef, useState } from "react";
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

  const scale = useRef(1);
  const [on, set] = useState(false);
  function toggle() {
    set(!on);
    onChange?.(!on);
  }
  const drag = usePointerPreview(
    0,
    (e, origin) => {
      if (e.type === "pointerdown") {
        const node = e.currentTarget;
        scale.current = node.getBoundingClientRect().height / node.offsetHeight || 1;
      }
      return Math.min(70, Math.max(0, (e.clientY - origin.y) / scale.current));
    },
    (distance) => {
      if (distance >= threshold) toggle();
    },
  );
  const ready = drag.current >= threshold;
  const recoil = "transform " + (drag.dragging ? 0 : ms) + "ms cubic-bezier(.2,.85,.35,1.24)";
  return (
    <div className="relative grid h-[186px] w-full justify-items-center">
      <div
        aria-hidden
        className="absolute top-14 h-32 w-full"
        style={{
          background: "radial-gradient(ellipse at top,#ffcf5ddb,#ffb52c55 48%,transparent 72%)",
          clipPath: "polygon(32% 0,68% 0,96% 100%,4% 100%)",
          opacity: on ? 1 : 0,
          transition: "opacity " + ms + "ms",
        }}
      />
      <div
        aria-hidden
        className="absolute top-10 size-9 rounded-full border border-line"
        style={{
          transition: "background-color " + ms + "ms, box-shadow " + ms + "ms",
          backgroundColor: on ? "#fff8bc" : "#a4b5bc",
          backgroundImage: "radial-gradient(circle at 40% 55%,#fff9,transparent 65%)",
          boxShadow: on ? "0 4px 20px #ffb52c, 0 12px 44px #ffc33399" : "inset 0 -4px 7px #35526344",
        }}
      />
      <span
        aria-hidden
        className="absolute top-12 h-9 w-0.5 origin-top bg-[#be843d]"
        style={{ transform: "scaleY(" + (1 + drag.current / 36) + ")", transition: recoil }}
      />
      <button
        {...drag.events}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={zh ? "拉绳灯" : "Pull cord lamp"}
        className="absolute top-[76px] grid size-11 touch-none cursor-grab place-items-center rounded-full active:cursor-grabbing focus-visible:outline-2"
        style={{ transform: "translateY(" + drag.current + "px)", transition: recoil }}
        onKeyDown={(e) => {
          if (e.repeat && e.key === "Enter") e.preventDefault();
        }}
        onClick={(e) => {
          if (e.detail === 0) {
            drag.cancel();
            toggle();
          }
        }}
      >
        <span
          aria-hidden
          style={{
            transform: ready && ms ? "scale(1.12)" : "scale(1)",
            transition: "transform " + ms / 3 + "ms ease-out",
          }}
          className={
            "h-7 w-4 rounded-full border border-amber-950/30 shadow-[inset_0_-3px_4px_#4b2d1566,0_3px_5px_#23150433] " +
            (ready
              ? "bg-teal-400"
              : "bg-linear-to-r from-[#ac672d] via-[#ffd98b] to-[#ad642c]")
          }
        />
      </button>
      <div aria-hidden className="pointer-events-none absolute top-0 flex w-32 flex-col items-center">
        <div className="h-3 w-6 rounded-t-lg bg-linear-to-r from-[#925921] via-[#ffde94] to-[#89531f]" />
        <div
          className="-mt-1 h-12 w-full rounded-t-[64px_48px] border border-black/15 shadow-lg"
          style={{
            background: "radial-gradient(ellipse at 30% 12%,#7ac3b6,#25796f 38%,#13534f 68%,#082e31)",
            boxShadow: "inset 0 2px 2px #fff5, inset 0 -4px 5px #061f2e55, 0 6px 12px #081e2726",
          }}
        />
        <div
          className="-mt-1 h-2 w-[132px] rounded-full border border-[#805321] bg-linear-to-r from-[#ae7331] via-[#ffe3a2] to-[#a46a2b]"
          style={{ boxShadow: on ? "0 3px 9px #ffbf38aa" : undefined, transition: "box-shadow " + ms + "ms" }}
        />
      </div>
      <span
        className="pointer-events-none absolute bottom-0 text-xs font-semibold"
        style={{ opacity: drag.dragging ? 0 : 1, transition: "opacity " + (drag.dragging ? 0 : ms) + "ms" }}
      >
        {on ? (zh ? "下拉关灯" : "Pull to turn off") : zh ? "下拉开灯" : "Pull to turn on"}
      </span>
    </div>
  );
}
