"use client";
import { useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { play, spring } from "./interaction-tools";

export function NotificationBell({
  zh,
  angle,
  duration,
}: {
  zh: boolean;
  angle: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [enabled, set] = useState(false);
  const body = useRef<SVGGElement>(null),
    tongue = useRef<SVGGElement>(null),
    waves = useRef<SVGGElement>(null);
  const metal = useId();
  const tones = enabled
    ? ["#aa5918", "#ffe483", "#fff4b5", "#f9af26", "#b5640c", "#ffc748"]
    : ["#727f99", "#dce5ef", "#fff", "#aebbd3", "#757f99", "#bfccdf"];
  function toggle() {
    set(!enabled);
    const time = enabled ? 0 : ms;
    play(
      body.current,
      [0, 1, -0.8, 0.55, -0.29, 0.12, 0].map((k) => ({ transform: `rotate(${k * angle}deg)` })),
      time,
    );
    play(
      tongue.current,
      [0, -0.75, 0.65, -0.42, 0.21, 0].map((k) => ({ transform: `rotate(${k * angle}deg)` })),
      time * 0.86,
      time * 0.14,
    );
    play(
      waves.current,
      [
        { transform: "scale(.72)", opacity: 0 },
        { opacity: 1, offset: 0.35 },
        { transform: "scale(1.13)", opacity: 0 },
      ],
      time,
      time * 0.16,
    );
  }
  return (
    <button
      type="button"
      aria-label={zh ? "订阅铃铛" : "Notification bell"}
      aria-pressed={enabled}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.repeat && e.key === "Enter") e.preventDefault();
      }}
      className="relative flex h-[170px] w-[170px] flex-col items-center justify-center gap-3 rounded-[32px] select-none focus-visible:outline-2"
    >
      <span
        className="relative grid size-[122px] place-items-center rounded-[36px]"
        style={{
          background: enabled
            ? "radial-gradient(circle at 50% 80%,var(--demo-green-soft,#694625),var(--demo-panel,#2f2826))"
            : "linear-gradient(140deg,var(--demo-panel,#3b414d),var(--demo-inset,#1b1d25))",
          boxShadow: "inset 0 1px 2px #ffffff4a,0 4px 0 #0e152531,0 12px 26px #11182d27",
        }}
      >
        <svg viewBox="0 0 120 120" aria-hidden width="112" className="overflow-visible">
          <defs>
            <linearGradient id={metal}>
              {tones.map((color, i) => (
                <stop key={i} offset={[0, 0.18, 0.3, 0.58, 0.9, 1][i]} stopColor={color} />
              ))}
            </linearGradient>
          </defs>
          <g
            ref={waves}
            fill="none"
            stroke="#ffb728"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0"
            style={{ transformOrigin: "60px 60px" }}
          >
            <path d="M22 30Q12 40 12 56M98 30Q108 40 108 56" />
          </g>
          <g ref={tongue} style={{ transformOrigin: "60px 46px" }}>
            <path d="M60 60v27" stroke={tones[0]} strokeWidth="5" />
            <circle cx="60" cy="89" r="9" fill={`url(#${metal})`} />
          </g>
          <g
            ref={body}
            style={{ transformOrigin: "60px 25px", filter: "drop-shadow(0 4px 3px #12102148)" }}
          >
            <circle cx="60" cy="25" r="7" fill="none" stroke={tones[3]} strokeWidth="5" />
            <path d="M26 81Q35 72 35 55C35 14 85 14 85 55Q85 72 94 81Z" fill={`url(#${metal})`} />
            <path d="M26 81H94" stroke={`url(#${metal})`} strokeWidth="8" strokeLinecap="round" />
            <path d="M30 76H90" stroke={tones[0]} strokeWidth="1.6" opacity=".55" />
          </g>
        </svg>
        <span
          aria-hidden
          className="absolute top-1 right-1 size-6 rounded-full border-[3px] border-surface bg-[#ff5255]"
          style={{ scale: enabled ? "1" : "0", transition: "scale " + ms + "ms " + spring }}
        />
      </span>
      <span className="text-sm font-semibold" aria-live="polite">
        {enabled ? (zh ? "提醒已开启" : "Notifications on") : zh ? "开启提醒" : "Turn on notifications"}
      </span>
    </button>
  );
}
