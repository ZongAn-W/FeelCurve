"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { usePointerPreview } from "./usePointerPreview";
import { coast } from "./studio-art";

export function CompositionGrid({
  zh,
  thickness,
  duration,
  compact,
}: {
  zh: boolean;
  thickness: number;
  duration: number;
  compact?: boolean;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [square, crop] = useState(false);
  const [golden, setGolden] = useState(false);
  const [offset, place] = useState(50);
  const move = usePointerPreview(
    offset,
    (e, origin) => {
      const room = (e.currentTarget.parentElement!.getBoundingClientRect().width * 7) / 16;
      return Math.max(0, Math.min(100, Math.round(offset + ((e.clientX - origin.x) / room) * 100)));
    },
    place,
  );
  const pct = golden ? 38.2 : 100 / 3;
  const width = square ? 56.25 : 100;
  const speed = move.dragging ? 0 : ms;
  return (
    <div className="w-full select-none" style={{ maxWidth: compact ? 238 : 404 }}>
      <div
        className="relative aspect-video overflow-hidden rounded-2xl shadow-md"
        style={{ background: coast + " center / cover" }}
      >
        <div
          {...(square ? move.events : {})}
          role={square ? "slider" : undefined}
          tabIndex={square ? 0 : undefined}
          aria-label={square ? (zh ? "裁切位置" : "Crop position") : undefined}
          aria-valuenow={square ? move.current : undefined}
          aria-valuemin={square ? 0 : undefined}
          aria-valuemax={square ? 100 : undefined}
          onKeyDown={(e) => {
            const key = { ArrowLeft: offset - 5, ArrowRight: offset + 5, Home: 0, End: 100 }[
              e.key as "Home" | "End" | "ArrowLeft" | "ArrowRight"
            ];
            if (typeof key !== "number") return;
            e.preventDefault();
            move.cancel();
            place(Math.max(0, Math.min(100, key)));
          }}
          className="absolute inset-y-0 touch-pan-y overflow-hidden focus-visible:outline-2 focus-visible:outline-white"
          style={{
            width: width + "%",
            left: ((100 - width) * move.current) / 100 + "%",
            cursor: square ? "ew-resize" : "default",
            outlineOffset: -5,
            boxShadow: "0 0 0 320px #060e26ad",
            transition: `width ${ms}ms,left ${speed}ms`,
          }}
        >
          {[pct, 100 - pct].map((pos, i) => (
            <span key={i} aria-hidden className="pointer-events-none">
              <span
                className="absolute inset-y-0 -translate-x-1/2 bg-white/80 shadow-sm"
                style={{ left: pos.toFixed(3) + "%", width: thickness, transition: "left " + ms + "ms" }}
              />
              <span
                className="absolute inset-x-0 -translate-y-1/2 bg-white/80 shadow-sm"
                style={{ top: pos.toFixed(3) + "%", height: thickness, transition: "top " + ms + "ms" }}
              />
            </span>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="absolute size-5 border-t-[3px] border-l-[3px] border-white"
              style={{
                left: i === 0 || i === 3 ? 0 : "auto",
                right: i === 1 || i === 2 ? 0 : "auto",
                top: i < 2 ? 0 : "auto",
                bottom: i > 1 ? 0 : "auto",
                transform: "rotate(" + i * 90 + "deg)",
              }}
            />
          ))}
          {square && (
            <span
              className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-2 text-white"
              aria-hidden
            >
              ↔
            </span>
          )}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-center gap-2 font-semibold">
        <button
          type="button"
          className="h-10 rounded-full bg-surface px-4 text-xs shadow-sm"
          style={{
            minWidth: 78,
            background: "var(--color-surface)",
            border: "1px solid var(--color-line)",
          }}
          aria-pressed={square}
          onClick={() => {
            move.cancel();
            crop(!square);
          }}
        >
          {square ? "1:1" : "16:9"}
        </button>
        <button
          type="button"
          className="h-10 rounded-full text-xs shadow-sm"
          style={{
            minWidth: 106,
            background: "var(--color-surface)",
            border: "1px solid var(--color-line)",
          }}
          aria-pressed={golden}
          onClick={() => setGolden(!golden)}
        >
          {golden ? (zh ? "黄金分割" : "Golden ratio") : zh ? "三分法" : "Thirds"}
        </button>
      </div>
    </div>
  );
}
