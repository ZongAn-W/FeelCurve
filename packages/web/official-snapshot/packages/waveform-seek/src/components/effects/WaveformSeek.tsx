"use client";
import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { useRaf, useInView } from "./motion-kit";
import { usePointerPreview } from "./usePointerPreview";

// This illustrative waveform has no backing audio.
const heights = Array.from(
  { length: 56 },
  (_, i) => 0.13 + 0.87 * Math.abs(Math.sin(i * 0.74 + 0.45) * Math.cos(i * 0.22)),
);
function clock(ms: number) {
  const total = Math.floor(ms / 100);
  return Math.floor(total / 10) + "." + (total % 10) + "s";
}
export function WaveformSeek({ zh, height, period }: { zh: boolean; height: number; period: number }) {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const [running, set] = useState(false);
  const [position, seek] = useState(0);
  const drag = usePointerPreview(
    position,
    (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      return Math.max(0, Math.min(100, Math.round((100 * (e.clientX - r.left)) / r.width)));
    },
    seek,
  );
  useRaf(inView && running && !reduced && !drag.dragging, (dt) =>
    seek((p) => (p + (100 * dt) / period) % 100),
  );
  const now = drag.current;
  const value = Math.floor(now);
  const playing = running && !reduced;
  const tone = "var(--demo-green,#52e5cc)";
  const playLabel = reduced
    ? zh
      ? "前进 10%"
      : "Advance 10%"
    : playing
      ? zh
        ? "暂停"
        : "Pause"
      : zh
        ? "播放"
        : "Play";
  return (
    <div
      ref={ref}
      className="w-full rounded-[22px] p-4 tabular-nums"
      style={{
        background: "linear-gradient(150deg,var(--demo-panel,#242d36),var(--demo-inset,#10161e))",
        boxShadow: "inset 0 1px 2px #a4ebff25,0 10px 24px #051a2e24",
      }}
    >
      <div className="relative flex items-center gap-[1%] rounded-lg" style={{ height: height + 20 }}>
        {heights.map((h, i) => {
          const d = Math.abs(i + 0.5 - (now * heights.length) / 100);
          return (
            <span
              key={i}
              aria-hidden
              className="min-w-0 flex-1 rounded-full"
              style={{
                height: Math.round(h * height),
                background: i + 0.5 < (now * heights.length) / 100 ? tone : "var(--color-muted)",
                opacity: i + 0.5 < (now * heights.length) / 100 ? 1 : 0.64,
                transform:
                  drag.dragging && !reduced
                    ? "scaleY(" + (1 + 0.22 * Math.max(0, 1 - d / 5)) + ")"
                    : "none",
              }}
            />
          );
        })}
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          aria-label={zh ? "播放位置" : "Playback position"}
          aria-valuetext={value + "%"}
          className="peer absolute inset-0 z-10 m-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          {...drag.events}
          onPointerDown={(e) => {
            if (e.isPrimary && e.button === 0) {
              e.preventDefault();
              drag.events.onPointerDown(e);
            }
          }}
          onChange={(e) => {
            if (!drag.dragging) seek(+e.target.value);
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-lg peer-focus-visible:ring-2 peer-focus-visible:ring-current"
        />
        <span
          aria-hidden
          className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full"
          style={{ left: now + "%", background: tone, boxShadow: "0 0 6px #1ddabc70" }}
        >
          <span
            className="absolute -top-px left-1/2 size-2 -translate-x-1/2 rounded-full"
            style={{ background: tone }}
          />
        </span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          aria-pressed={reduced ? undefined : running}
          aria-label={playLabel}
          onClick={() => (reduced ? seek((value + 10) % 100) : set(!running))}
          className="grid size-11 shrink-0 place-items-center rounded-full text-xs font-semibold focus-visible:outline-2"
          style={{ background: tone, color: "var(--demo-panel,#052721)" }}
        >
          {reduced ? (
            "+10%"
          ) : (
            <svg aria-hidden width="22" viewBox="0 0 20 20" fill="currentColor">
              <path d={playing ? "M4 3h4v14H4zm8 0h4v14h-4z" : "M5 2v16l13-8Z"} />
            </svg>
          )}
        </button>
        <output aria-live="off" className="font-mono text-lg font-bold">
          {value}%
        </output>
        <span className="ml-auto whitespace-nowrap font-mono text-xs text-muted">
          {clock((now * period) / 100)} / {clock(period)}
        </span>
      </div>
    </div>
  );
}
