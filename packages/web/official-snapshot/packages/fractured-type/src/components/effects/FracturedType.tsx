"use client";

import { useState, type CSSProperties } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function fractureHeight(percent: number) {
  return Math.max(32, Math.min(68, percent));
}

const edge = [1, -1, 3, 0, -4, 2, -2, 6, 2, 4, -7, -2, 0, -3, 1, -5, 2, 0, 5, -2, 2];

export function FracturedType({ zh, gap, duration }: {
  zh: boolean;
  gap: number;
  duration: number;
}) {
  const reduced = useReducedMotion();
  const [pinned, setPinned] = useState(false);
  const [hover, setHover] = useState(false);
  const [height, setHeight] = useState(50);
  const open = hover || pinned;
  const text = zh ? "断层" : "Fault";
  const track = edge.map((offset, i) => `${i * 5}% ${height + offset}%`);
  const upper = `polygon(0 0, 100% 0, ${[...track].reverse().join(", ")})`;
  const lower = `polygon(${track.join(", ")}, 100% 100%, 0 100%)`;
  const transition = reduced ? "none" : `transform ${duration}ms cubic-bezier(.2,.8,.25,1), opacity ${duration}ms`;
  const part = (top: boolean, shadow: boolean): CSSProperties => {
    const sign = top ? -1 : 1;
    const shift = open && !reduced ? gap * sign : 0;
    return {
      clipPath: top ? upper : lower,
      transform: `translate(${shift * .22}px, ${shift * (shadow ? .25 : .5)}px)`,
      color: shadow || (reduced && open) ? (top ? "#ff653c" : "#4a77ff") : undefined,
      opacity: shadow && !open ? 0 : 1,
      transition,
    };
  };
  function reset() {
    setPinned(false);
    setHover(false);
  }

  return (
    <button type="button" aria-label={zh ? "固定或合拢“断层”裂纹" : "Pin or close the split in Fault"}
      aria-pressed={pinned}
      className="relative block w-full touch-pan-y cursor-crosshair select-none rounded-xl text-ink outline-offset-2 focus-visible:outline-2"
      style={{ containerType: "inline-size", aspectRatio: "2.2" }}
      onPointerMove={e => {
        if (pinned || e.pointerType === "touch") return;
        const rect = e.currentTarget.getBoundingClientRect();
        setHeight(fractureHeight((e.clientY - rect.top) / rect.height * 100));
        setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onPointerCancel={() => setHover(false)}
      onKeyDown={e => { if (e.key === "Escape") reset(); }}
      onBlur={reset}
      onClick={e => {
        if (pinned) return reset();
        if (!e.detail || !hover) setHeight(50);
        setPinned(true);
      }}>
      <span aria-hidden className="absolute inset-0 grid place-items-center"
        style={{
          fontSize: zh ? "32cqw" : "35cqw", lineHeight: 1, fontWeight: 900,
          letterSpacing: zh ? ".025em" : "-.065em",
          fontFamily: zh ? "'Microsoft YaHei', sans-serif" : "Arial, sans-serif",
        }}>
        <span className="absolute inset-0 grid place-items-center" style={{ opacity: open ? 0 : 1, transition: reduced || open ? "none" : `opacity 0ms ${duration}ms` }}>{text}</span>
        {[[true, true], [false, true], [true, false], [false, false]].map(([top, shadow], i) => (
          <span key={i} className="absolute inset-0 grid place-items-center" style={part(top, shadow)}>{text}</span>
        ))}
      </span>
    </button>
  );
}
