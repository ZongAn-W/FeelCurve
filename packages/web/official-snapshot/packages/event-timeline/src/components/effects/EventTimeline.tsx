"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { surface, tone, ease, spreadRow } from "./motion-controls";
import { play } from "./interaction-tools";

const hours = ["08:00", "12:00", "17:00"];
export function EventTimeline({
  zh,
  size,
  duration,
  compact,
}: {
  zh: boolean;
  size: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [n, set] = useState(0);
  const [back, reverse] = useState(false);
  const status = useRef<HTMLOutputElement>(null);
  const previous = useRef<HTMLSpanElement>(null);
  const state = (zh ? ["已揽收", "运输中", "已送达"] : ["Picked up", "In transit", "Delivered"])[n];
  const street = tone("#fff", "#3c464e"),
    ink = tone("#164b47", "#94f1d6");
  const motion = "transform " + ms + "ms " + ease;
  function jump(i: number) {
    if (i === n) return;
    reverse(i < n);
    previous.current!.textContent = state;
    play(previous.current, [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], ms * 0.62);
    set(i);
    play(
      status.current,
      [
        { opacity: 0, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      ms * 0.38,
      ms * 0.62,
    );
  }
  return (
    <div
      style={{ ...surface, maxWidth: 390, padding: 0, overflow: "hidden", containerType: "inline-size" }}
    >
      <div className="relative" style={{ background: tone("#e0e8e1", "#222d32") }}>
        <svg viewBox="0 0 360 104" aria-hidden className="block w-full">
          <path d="M0 0H102L64 44H0ZM360 104H247L286 71H360Z" fill={tone("#afd7ad", "#305447")} />
          <path
            d="M-2 38H72L111 -8M21 -4L45 116M58 106L129 31 235 53 265 -5M99 120L140 74 260 104 351 0M133 -5L104 110M173 0L146 124M276 0L368 42M275 120L350 46M321 119L303 43M20 5L-4 26"
            fill="none"
            stroke={street}
            strokeWidth="6"
          />
          <path
            d="M186 -12C184 30 237 31 212 64S174 92 193 122"
            fill="none"
            stroke={tone("#92cce5", "#205377")}
            strokeWidth="19"
          />
          <path d="M0 72H360" stroke={street} strokeWidth="19" />
          <path
            d="M60 72H300"
            stroke={tone("#8ca6a0", "#7a9295")}
            strokeWidth="4"
            strokeDasharray="4 5"
          />
          <path
            d="M60 72H300"
            stroke={tone("#0a8872", "#45d8bd")}
            strokeWidth="5"
            strokeLinecap="round"
            style={{
              transformOrigin: "60px 72px",
              transform: "scaleX(" + n / 2 + ")",
              transition: motion,
            }}
          />
          <g style={{ transform: "translateX(" + (60 + 120 * n) + "px)", transition: motion }}>
            <g
              transform={"translate(0 63) scale(" + (back ? -1 : 1) + " 1)"}
              style={{ filter: "drop-shadow(0 3px 2px #051d282f)" }}
            >
              <ellipse cy="2" rx="27" ry="3" fill="#133744" opacity=".23" />
              <rect x="-27" y="-31" width="35" height="25" rx="4" fill="#ffab46" />
              <path d="M-13-31h6v10l-3-2-3 2Z" fill="#fff4bd" />
              <path d="M9-24h12l8 10v10H9Z" fill="#158666" />
              <path d="M13-21h6l6 8H13Z" fill="#c8f6ee" />
              <path d="M-26-6H29" stroke="#163039" strokeWidth="4" />
              {[-17, 18].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="-3" r="6" fill="#163039" />
                  <circle cx={x} cy="-3" r="2.5" fill="#dfe8e9" />
                </g>
              ))}
            </g>
          </g>
        </svg>
        <div className="absolute inset-x-0 grid grid-cols-3" style={{ top: "calc(69.23% - 18px)" }}>
          {hours.map((h, i) => (
            <button
              key={h}
              type="button"
              aria-pressed={n === i}
              aria-label={h}
              onClick={() => jump(i)}
              className="relative flex flex-col items-center rounded-md focus-visible:outline-2"
              style={{ height: "calc(9cqw + 44px)" }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 18,
                  transform: "translateY(-50%)",
                  width: size,
                  height: size,
                  borderRadius: "100%",
                  background: i <= n ? "#10a380" : "#839597",
                  border: "3px solid white",
                  boxShadow: i === n ? "0 0 0 4px #19aa7950" : "0 1px 3px #0003",
                  transition: `background-color ${ms * 0.3}ms,box-shadow ${ms * 0.4}ms`,
                }}
              />
              <span
                className="absolute bottom-1 font-mono text-xs font-semibold tabular-nums"
                style={{ color: i === n ? ink : "var(--color-muted)" }}
              >
                {h}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div style={{ ...spreadRow, marginTop: 26, padding: compact ? "9px 14px" : "16px 20px" }}>
        <span className="relative font-bold" style={{ fontSize: compact ? 15 : 19 }}>
          <span aria-hidden ref={previous} className="absolute whitespace-nowrap opacity-0" />
          <output ref={status} className="block">
            {state}
          </output>
        </span>
        <span className="font-mono text-xs text-muted">{n + 1} / 3</span>
      </div>
    </div>
  );
}
