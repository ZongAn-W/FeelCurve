"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { clamp, focusRing, Icon } from "./motion-kit";
import { usePointerPreview } from "./usePointerPreview";

type Props = { zh: boolean; distance: number; springMs: number; height: number };
export function SlideToConfirm({ zh, distance, springMs, height }: Props) {
  const ms = useReducedMotion() ? 0 : springMs;
  const track = useRef<HTMLDivElement>(null);
  const [confirmed, confirm] = useState(false);
  const knob = height - 8;
  const drag = usePointerPreview(
    confirmed ? 1 : 0,
    (event, start) => {
      const rect = track.current!.getBoundingClientRect();
      // Both end stops have a 4px inset. Measure travel in pointer coordinates.
      const travel = rect.width - rect.height;
      return clamp((event.clientX - start.x) / Math.max(1, travel), 0, 1);
    },
    (fraction) => confirm(fraction * 100 >= distance),
  );
  const ratio = drag.current;
  const ready = ratio * 100 >= distance;
  const motion = drag.dragging || !ms ? "none" : `transform ${ms}ms cubic-bezier(.16,1.07,.34,1.02)`;
  const label = confirmed
    ? zh
      ? "已确认"
      : "Confirmed"
    : ready
      ? zh
        ? "松手确认"
        : "Release to confirm"
      : zh
        ? "滑动确认"
        : "Slide to confirm";
  const mint = "var(--demo-green,#9df7d0)";
  return (
    <div className="relative w-full select-none pb-10 text-center">
      <svg aria-hidden viewBox="0 0 60 60" className="mx-auto mb-3 size-14 overflow-visible">
        <circle
          cx="30"
          cy="30"
          r="28"
          fill="var(--color-surface)"
          stroke="var(--color-line)"
          strokeWidth="2"
        />
        <circle
          cx="30"
          cy="30"
          r="28"
          fill="none"
          stroke={mint}
          strokeWidth="3"
          strokeLinecap="round"
          transform="rotate(-90 30 30)"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - ratio}
          style={{ transition: drag.dragging || !ms ? "none" : "stroke-dashoffset " + ms + "ms" }}
        />
        <path
          d="M22 28V22a8 8 0 0 1 16 0v6"
          fill="none"
          stroke={mint}
          strokeWidth="3"
          strokeLinecap="round"
          style={{
            transformOrigin: "38px 29px",
            transform: confirmed ? "rotate(36deg)" : ready ? "translateY(-3px)" : "none",
            transition: ms ? "transform 170ms ease-out" : "none",
          }}
        />
        <rect x="17" y="26" width="26" height="19" rx="5" fill={mint} />
        <path
          d={confirmed ? "M24 35l4 4 8-8" : "M30 33v5"}
          stroke="var(--color-surface)"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      <div
        ref={track}
        className="relative w-full rounded-full"
        style={{
          height,
          background: "linear-gradient(var(--demo-green-soft,#102d2b),var(--demo-panel,#204640))",
          boxShadow: "inset 0 2px 6px #001c2240,inset 0 -1px 1px #7ce1c24a,0 6px 16px #1028291f",
        }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
          <div
            className="absolute inset-y-0 right-0 w-full rounded-full"
            style={{
              background: "linear-gradient(100deg,#128669,#16a67d)",
              transform: `translateX(calc(${(ratio - 1) * 100}% + ${(1 - ratio) * height}px))`,
              transition: motion,
            }}
          />
          <span
            className="absolute inset-0 grid place-items-center text-sm font-semibold"
            style={{
              color: confirmed ? "white" : "var(--demo-green,#bfe3d8)",
              opacity: confirmed ? 1 : Math.max(0, 1 - ratio * 3),
            }}
          >
            {confirmed ? label : zh ? "滑动确认" : "Slide to confirm"}
          </span>
          {drag.dragging && (
            <span
              className="absolute inset-y-0 left-5 flex items-center text-xs font-bold tabular-nums text-white"
              style={{ opacity: clamp((ratio - 0.28) * 5, 0, 1) }}
            >
              {ready ? (zh ? "松手确认" : "Release") : Math.floor(ratio * 100) + "%"}
            </span>
          )}
          {!confirmed && (
            <span className="absolute inset-y-0" style={{ left: height / 2, right: height / 2 }}>
              <span
                className="absolute top-1/2 h-[54%] -translate-x-1/2 -translate-y-1/2 border-l-2 border-dashed"
                style={{ left: distance + "%", borderColor: mint, opacity: drag.dragging ? 0.88 : 0 }}
              />
            </span>
          )}
          {!confirmed && !drag.dragging && (
            <svg
              aria-hidden
              className="absolute right-[6%] top-1/2 -translate-y-1/2"
              width="30"
              viewBox="0 0 30 20"
              fill="none"
              stroke={mint}
              strokeWidth="2"
              strokeLinecap="round"
            >
              {[0, 1, 2].map((i) => (
                <path
                  key={i}
                  d="m3 5 5 5-5 5"
                  transform={"translate(" + i * 9 + " 0)"}
                  opacity={0.3 + i * 0.3}
                />
              ))}
            </svg>
          )}
        </div>
        <div
          className="pointer-events-none absolute top-1 left-1"
          style={{
            width: `calc(100% - ${height}px)`,
            transform: "translateX(" + ratio * 100 + "%)",
            transition: motion,
          }}
        >
          <button
            type="button"
            role="slider"
            aria-label={zh ? "滑动确认手柄" : "Slide to confirm handle"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ratio * 100)}
            aria-valuetext={ready ? label : Math.floor(ratio * 100) + "%"}
            {...drag.events}
            onPointerDown={(event) => {
              if (!confirmed) drag.events.onPointerDown(event);
            }}
            onKeyDown={(event) => {
              if (!["End", "ArrowRight", "Home", "Escape"].includes(event.key)) return;
              event.preventDefault();
              drag.cancel();
              if (event.key !== "Escape") confirm(event.key !== "Home");
            }}
            className={`pointer-events-auto grid touch-pan-y place-items-center rounded-full ${focusRing}`}
            style={{
              width: knob,
              height: knob,
              cursor: confirmed ? "default" : drag.dragging ? "grabbing" : "grab",
              color: "#093d31",
              background: ready ? "#fff" : "linear-gradient(#ceffe9,#72e9b4)",
              boxShadow: ready
                ? "0 0 0 3px #9df7d077,0 2px 10px #02161144"
                : "inset 0 1px 2px #fff,0 3px 7px #00261f4d",
            }}
          >
            <span
              style={{
                transform: ready ? "scale(1.14)" : "none",
                transition: ms ? "transform 120ms" : "none",
              }}
            >
              <Icon name={confirmed ? "check" : "arrow"} size={20} />
            </span>
          </button>
        </div>
      </div>
      <span role="status" className="sr-only">
        {confirmed ? label : ""}
      </span>
      {confirmed && (
        <button
          type="button"
          className={`absolute inset-x-0 bottom-0 mx-auto h-10 text-xs text-muted underline ${focusRing}`}
          onClick={() => {
            confirm(false);
            track.current?.querySelector("button")?.focus({ preventScroll: true });
          }}
        >
          {zh ? "重置" : "Reset"}
        </button>
      )}
    </div>
  );
}
