"use client";
import { useId, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, useDrag } from "./interaction-tools";

export function SunriseClock({
  zh,
  travel,
  duration,
}: {
  zh: boolean;
  travel: number;
  duration: number;
}) {
  const id = useId();
  const ms = useReducedMotion() ? 0 : duration;
  const [h, set] = useState(7);
  const { offset, handlers } = useDrag((_, y, cancel) => {
    if (!cancel) set(clamp(Math.round(h - y / travel), 6, 12));
  }, true);
  const time = clamp(h - (offset?.y ?? 0) / travel, 6, 12);
  const hour = Math.round(time);
  const p = (time - 6) / 6,
    x = 266 - 88 * p,
    y = 129 - 87 * Math.sin((p * Math.PI) / 2);
  const ease = offset ? "0ms" : ms + "ms ease-out";
  const shadow = "opacity " + ease;
  const move = "transform " + ease;
  return (
    <button
      type="button"
      {...handlers}
      aria-label={(zh ? "日出时间 " : "Sunrise time ") + hour + ":00"}
      onClick={(e) => {
        if (!e.detail) set(h === 12 ? 6 : h + 1);
      }}
      onKeyDown={(e) => {
        handlers.onKeyDown(e);
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          if (!offset) set(clamp(h + (e.key === "ArrowUp" ? 1 : -1), 6, 12));
        }
      }}
      style={{
        ...handlers.style,
        height: "auto",
        aspectRatio: "320/218",
        background: "#313164",
        color: "white",
        borderRadius: 24,
        boxShadow: "0 10px 22px #14132e30",
      }}
    >
      <svg aria-hidden viewBox="0 0 320 218" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id={id + "sky"} x2="0" y2="1">
            <stop stopColor="#36336a" />
            <stop offset=".55" stopColor="#f38d7e" />
            <stop offset=".85" stopColor="#ffcc8d" />
          </linearGradient>
          <linearGradient id={id + "day"} x2="0" y2="1">
            <stop stopColor="#22609d" />
            <stop offset=".82" stopColor="#a5e3f3" />
          </linearGradient>
          <radialGradient id={id + "glow"}>
            <stop stopColor="#fffac5" />
            <stop offset=".46" stopColor="#ffd274" stopOpacity=".48" />
            <stop offset="1" stopColor="#ffad4f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id + "water"} x2="0" y2="1">
            <stop stopColor="#d48980" />
            <stop offset="1" stopColor="#2c355f" />
          </linearGradient>
        </defs>
        <rect width="320" height="154" fill={"url(#" + id + "sky)"} />
        <rect
          width="320"
          height="154"
          fill={"url(#" + id + "day)"}
          style={{ opacity: p, transition: shadow }}
        />
        <path
          d="M266 129 Q222 57 178 42"
          fill="none"
          stroke="#fff9"
          strokeDasharray="2 5"
          strokeLinecap="round"
        />
        <g style={{ transform: "translate(" + x + "px," + y + "px)", transition: move }}>
          <circle r="85" fill={"url(#" + id + "glow)"} />
          <circle r="19" fill="#ffffd9" />
        </g>
        <g fill="#fff6" style={{ transform: "translateX(" + p * 30 + "px)", transition: move }}>
          <path d="M59 97Q78 91 92 92Q106 79 126 91L159 94Z" />
          <path d="M204 74Q224 69 235 71Q250 61 272 71L301 72Z" />
        </g>
        <path
          d="M0 90L21 86 54 101 68 97 111 122 154 106 173 111 182 109 233 139 282 131 320 99V155H0Z"
          fill="#755677"
          opacity=".77"
        />
        <path d="M0 90L35 99 79 124 99 121 170 146 219 152 320 127V159H0Z" fill="#434673" />
        <rect y="151" width="320" height="67" fill={"url(#" + id + "water)"} />
        <rect
          y="151"
          width="320"
          height="67"
          fill="#4c92ab"
          style={{ opacity: p, transition: shadow }}
        />
        <g style={{ transform: "translateX(" + x + "px)", transition: move }}>
          {Array.from({ length: 14 }, (_, i) => (
            <ellipse
              key={i}
              cx={Math.sin(i * 16) * 6}
              cy={153 + i * 3.4}
              rx={7 + ((i * 7) % 19)}
              ry=".85"
              fill="#fff2bb"
              opacity={0.92 - i * 0.06}
            />
          ))}
        </g>
        <path d="M0 117Q33 134 65 148L141 162 39 166 0 181ZM320 135L278 152 320 155Z" fill="#262d52" />
        {Array.from({ length: 20 }, (_, i) => (
          <path
            key={i}
            d={
              "M" +
              i * 5 +
              " " +
              (141 + i * 1.02) +
              "l4 -" +
              (8 + ((i * 11) % 19)) +
              " 5 " +
              (8 + ((i * 11) % 19)) +
              "Z"
            }
            fill="#262d52"
          />
        ))}
        <path d="M0 171Q52 153 115 183T231 205L320 182V220H0Z" fill="#19223f" />
      </svg>
      <output
        className="absolute top-[10%] left-[7%] font-bold tracking-tight tabular-nums"
        style={{ fontSize: "clamp(25px,5vw,38px)" }}
      >
        {String(hour).padStart(2, "0")}:00
      </output>
      <span className="absolute bottom-[7%] left-[7%] text-xs font-semibold">
        {hour === 12 ? (zh ? "向下拖动 ↓" : "Drag down ↓") : zh ? "向上拖动 ↑" : "Drag up ↑"}
      </span>
    </button>
  );
}
