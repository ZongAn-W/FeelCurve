"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing } from "./motion-kit";

type Props = { zh: boolean; speed: number; bands: number; height: number };

export function AuroraBackground({ zh, speed, bands, height }: Props) {
  const reduced = useReducedMotion();
  const [tilt, setTilt] = useState(0);
  const drag = useRef({ x: 0, tilt: 0, active: false });
  return (
    <div
      tabIndex={0}
      aria-label={`${zh ? "极光光带，倾角" : "Aurora bands, tilt"} ${Math.round(tilt)}°`}
      className={`relative h-[200px] w-full touch-pan-y overflow-hidden rounded-2xl border border-line bg-slate-950 outline-none ${focusRing}`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, tilt, active: true };
      }}
      onPointerMove={(event) => {
        if (!drag.current.active) return;
        const dx = event.clientX - drag.current.x;
        setTilt(clamp(drag.current.tilt + dx * 0.22, -18, 18));
      }}
      onPointerUp={() => {
        drag.current.active = false;
      }}
      onPointerCancel={() => {
        drag.current.active = false;
        setTilt(drag.current.tilt);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") setTilt((value) => clamp(value - 3, -18, 18));
        if (event.key === "ArrowRight") setTilt((value) => clamp(value + 3, -18, 18));
        if (event.key === "Escape") setTilt(drag.current.tilt);
      }}
    >
      <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 300 200">
        {Array.from({ length: 94 }, (_, i) => (
          <circle key={i} cx={(i * 127.6) % 300} cy={(i * i * 13.82) % 166} r={i % 6 === 0 ? 1 : .55} fill="#fff" opacity={.3 + (i % 7) / 11} />
        ))}
      </svg>
      <div className="absolute inset-0" style={{ transform: `rotate(${tilt}deg)`, transition: reduced || drag.current.active ? "none" : "transform 220ms ease" }}>
        {Array.from({ length: bands }, (_, index) => (
          <span
            key={index}
            aria-hidden
            className="absolute -left-1/4 w-[150%] mix-blend-screen"
            style={{
              height: `${height}%`,
              top: `${12 + index * (78 - height) / Math.max(1, bands - 1)}%`,
              background: `linear-gradient(0deg, transparent 4%, hsl(${154 + index * 38} 100% 65% / .82) 14%, transparent 76%), repeating-linear-gradient(93deg, transparent 0 2px, #ffffff19 4px 6px)`,
              maskImage: "linear-gradient(transparent, black 86%, transparent)",
              borderRadius: index % 2 ? "0 0 100% 10%" : "0 0 16% 100%",
              filter: "blur(3px)",
              rotate: index % 2 ? "9deg" : "-15deg",
              animation: `fc-aurora-flow ${speed}s ease-in-out ${index * -1.8}s infinite alternate`,
              animationPlayState: reduced ? "paused" : "running",
            }}
          />
        ))}
      </div>
      <svg aria-hidden className="absolute inset-x-0 bottom-0 w-full" viewBox="0 0 316 80">
        <path fill="#172546" d="M0 34 40 12 59 29 91 16 127 41 145 31 156 39 191 18 248 47 281 23 316 37V80H0Z"/>
        <path fill="#050b1e" d="M0 25 94 54 148 49 196 64 316 18V80H0Z"/>
        {Array.from({length: 36}, (_, i) => (
          <path key={i} transform={`translate(${i*9} ${52 - Math.abs(17-i)*1.8 + i%4*3})`} d="M0 0l-6 18h3l-6 12H9L3 18h3Z" fill="#050b1e"/>
        ))}
      </svg>
      <span className="absolute bottom-2 right-3 text-[11px] text-white/75">
        {tilt > 0 ? "+" : ""}{Math.round(tilt)}°
      </span>
      <style>
        {"@keyframes fc-aurora-flow { 0% { translate: -12% -12%; } 100% { translate: 12% 12%; } }"}
      </style>
    </div>
  );
}
