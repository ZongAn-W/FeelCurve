"use client";

// Interaction inspired by 夏夏的AI灵感 · 拉绳台灯开关 (MIT).
// https://github.com/xiaxia-motion/xiaxia-motion-library/blob/103848cea7d7d50855b9c1a82b88c2f981c32f24/source/26-switch-lamp.js
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";

type Props = {
  compact?: boolean;
  threshold: number;
  duration: number;
  zh: boolean;
  onChange?: (lit: boolean) => void;
};
export function PullCordSwitch({ zh, compact, threshold, duration, onChange }: Props) {
  const ms = useReducedMotion() ? 0 : duration;

  const scale = useRef(1);
  const room = useRef<HTMLDivElement>(null);
  const [on, set] = useState(false);
  function toggle() {
    set(!on);
    onChange?.(!on);
  }
  const drag = usePointerPreview(
    { x: 0, y: 0 },
    (event, origin) => {
      const node = room.current!;
      if (event.type === "pointerdown")
        scale.current = node.getBoundingClientRect().height / node.offsetHeight || 1;
      return {
        x: Math.min(48, Math.max(-48, (event.clientX - origin.x) / scale.current)),
        y: Math.min(70, Math.max(0, (event.clientY - origin.y) / scale.current)),
      };
    },
    ({ y }) => {
      if (y >= threshold) toggle();
    },
  );
  const { x, y } = drag.current;
  const ready = y >= threshold;
  const h = compact ? 186 : 278,
    rim = compact ? 54 : 99,
    radius = compact ? 62 : 90;
  const len = compact ? 25 : 72;
  const swing =
    ms && !drag.dragging
      ? ms * 2 + "ms linear(0, .52 10%, 1.16 22%, 1.28 29%, .94 48%, .9 55%, 1.04 75%, 1)"
      : "0ms";
  const fade = "opacity " + ms + "ms";
  const metal = "linear-gradient(90deg,#70401d,#d99c53 21%,#ffedb0 39%,#b57237 73%,#4b291c)";
  const cord = "M60 0 Q" + (60 + x * 0.28) + " " + (len + y) * 0.54 + " " + (60 + x) + " " + (len + y);
  return (
    <div
      ref={room}
      className="relative isolate w-full overflow-hidden rounded-[26px] select-none"
      style={{
        height: h,
        background:
          "radial-gradient(ellipse at 50% 25%,var(--demo-panel,#344447),var(--demo-inset,#10161c) 86%)",
        boxShadow: "inset 0 1px 2px #a0b0a540,0 12px 30px #1118271c",
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          opacity: +on,
          transition: fade,
          background:
            "radial-gradient(ellipse at 50% 91%,#ffedac 0%,transparent 32%),radial-gradient(ellipse at 50% 58%,#ffcf74,#995829 66%,#452b24)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0"
        style={{
          top: rim,
          opacity: +on,
          transition: fade,
          background:
            "conic-gradient(at 50% -60%, transparent 137deg, #fff6b670 149deg, #fff9c9ab 179deg, #fff6b670 211deg, transparent 223deg)",
          maskImage: "linear-gradient(black,transparent 95%)",
        }}
      />
      <div
        aria-hidden
        className="absolute left-1/2 top-0 h-1/4 w-1 -translate-x-1/2 bg-linear-to-r from-black to-[#515252]"
      />
      <div
        aria-hidden
        className="absolute left-1/2 -translate-x-1/2"
        style={{ width: radius * 2, height: radius * 0.8, top: rim - radius * 0.8 }}
      >
        <div
          className="absolute -top-2 left-[42%] h-4 w-[16%] rounded-t-md"
          style={{ background: metal }}
        />
        <div
          className="absolute inset-0 rounded-t-[100%_130%]"
          style={{
            background:
              "radial-gradient(ellipse at 29% 17%,#8acdc0,#277b72 30%,#104b47 58%,#04181d 86%)",
            boxShadow: "inset 0 2px 2px #ffffff75,inset 0 -10px 8px #02292b99,0 6px 18px #061e2344",
          }}
        />
        <div
          className="absolute -bottom-[12%] h-[26%] w-full rounded-[50%]"
          style={{ background: metal }}
        >
          <div
            className="absolute inset-x-[2%] bottom-0 h-[72%] rounded-[50%]"
            style={{
              background: on ? "#fff3b8" : "#393026",
              boxShadow: on ? "0 8px 24px #ffdb70" : "none",
              transition: "all " + ms + "ms",
            }}
          />
        </div>
        <div
          className="absolute top-full left-[36%] h-[36%] w-[28%] rounded-b-full"
          style={{
            background: on ? "#fffed6" : "linear-gradient(#354548,#a9bbbe)",
            boxShadow: on
              ? "0 0 18px 6px #ffe680,0 16px 60px 10px #ffe794"
              : "inset 0 -3px 4px #fffffe42",
            transition: "all " + ms + "ms",
          }}
        />
      </div>
      <div className="absolute" style={{ left: "calc(50% + " + radius * 0.58 + "px)", top: rim + 3 }}>
        <svg
          aria-hidden
          width="120"
          height={len + 80}
          style={{ maxWidth: "none" }}
          className="pointer-events-none absolute -left-[60px] overflow-visible"
        >
          <path
            d={cord}
            stroke={on ? "#694221" : "#b28c5e"}
            strokeWidth="1.6"
            fill="none"
            style={{ transition: "d " + swing }}
          />
        </svg>
        <button
          {...drag.events}
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={zh ? "拉绳灯" : "Pull cord lamp"}
          className="absolute -left-[22px] grid size-11 touch-none cursor-grab place-items-center rounded-full active:cursor-grabbing focus-visible:outline-2"
          style={{
            top: len - 10,
            transformOrigin: "50% 10px",
            transform: "translate(" + x + "px," + y + "px) rotate(" + -x * 0.45 + "deg)",
            transition: "transform " + swing,
          }}
          onKeyDown={(e) => {
            if (e.repeat && e.key === "Enter") e.preventDefault();
          }}
          onClick={(e) => {
            if (!e.detail) {
              drag.cancel();
              toggle();
            }
          }}
        >
          <span
            aria-hidden
            className="h-7 w-4 rounded-full"
            style={{
              background: metal,
              boxShadow: ready
                ? "0 0 0 4px #fff4bc,0 0 16px #ffbe41"
                : "inset 0 -3px 3px #481f1970,0 4px 6px #1b0a0459",
            }}
          />
        </button>
      </div>
      <span
        className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs font-semibold"
        style={{
          opacity: drag.dragging ? 0 : 1,
          color: on ? "#502814" : "var(--color-ink)",
          transition: fade,
        }}
      >
        {on ? (zh ? "下拉关灯" : "Pull to turn off") : zh ? "下拉开灯" : "Pull to turn on"}
      </span>
    </div>
  );
}
