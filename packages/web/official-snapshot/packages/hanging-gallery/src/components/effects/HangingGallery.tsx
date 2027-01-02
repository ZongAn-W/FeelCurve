"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

const palettes = [
  ["#344790", "#bcd9ff", "#ff835a"],
  ["#e67239", "#ffe2ad", "#8a233f"],
  ["#10766a", "#f1ea94", "#043e47"],
  ["#7e4ac8", "#ffcbda", "#45286c"],
  ["#bc3153", "#ffc8a3", "#74234a"],
];

function Poster({ index }: { index: number }) {
  const [paper, ink, accent] = palettes[index];
  return (
    <svg viewBox="0 0 100 126" className="w-full rounded-[6%]" style={{ background: paper }} fill={ink}>
      <circle cx="50" cy="9" r="3" fill="#222332" stroke="#fff9" strokeWidth="2" />
      {index === 0 && <>
        <circle cx="49" cy="62" r="32" fill={accent} />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M0 ${68 + i * 7} q25 -28 50 -4 t50 -4 v14 h-100Z`} stroke={paper} strokeWidth="2" />
        ))}
      </>}
      {index === 1 && <>
        {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx="50" cy="41" rx="10" ry="22" transform={`rotate(${36 * i} 50 64)`} />)}
        <circle cx="50" cy="64" r="17" fill={accent} />
      </>}
      {index === 2 && <>
        <circle cx="64" cy="42" r="20" />
        <path d="M0 90 38 32 100 108V126H0Z" fill={accent} />
        <path d="M0 116 62 65 100 98V126H0Z" />
      </>}
      {index === 3 && Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="50" cy="65" rx="40" ry="15" fill="none" stroke={ink} strokeWidth="2" transform={`rotate(${15 * i} 50 65)`} />
      ))}
      {index === 4 && Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${10 + 8 * i} 110V65a${40 - i * 8} ${40 - i * 8} 0 0 1 ${80 - i * 16} 0v45`}
          fill="none" stroke={i % 2 ? accent : ink} strokeWidth="6" />
      ))}
    </svg>
  );
}

export function galleryStep(dx: number) {
  return Math.abs(dx) < 40 ? 0 : dx < 0 ? 1 : -1;
}

export function HangingGallery({ zh, angle, duration }: {
  zh: boolean;
  angle: number;
  duration: number;
}) {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState(0);
  const [pose, setPose] = useState({ offset: 0, tilt: 0 });
  const animation = useRef<number | null>(null);
  const drag = useRef<{ id: number; start: number; offset: number; moved: boolean } | null>(null);
  const suppress = useRef(false);
  const names = zh ? ["潮汐", "花期", "山谷", "轨道", "拱门"] : ["Tide", "Bloom", "Valley", "Orbit", "Arch"];
  const count = names.length;

  function stop() {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
  }

  useEffect(() => {
    setPose({ offset: 0, tilt: 0 });
    drag.current = null;
    return stop;
  }, [angle, duration, reduced]);

  function settle(step: number) {
    stop();
    drag.current = null;
    setSelected((current) => (current + step + count) % count);
    const offset = pose.offset + step;
    if (reduced) {
      setPose({ offset: 0, tilt: 0 });
      return;
    }
    // Rebase by one slot when the selected index changes, preserving each pin's position.
    const start = performance.now();
    const tilt = pose.tilt;
    const tick = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - start) / duration));
      const swing = tilt * Math.cos(3 * Math.PI * t) - offset * Math.sin(3 * Math.PI * t);
      setPose({
        offset: offset * (1 - Math.min(1, t * 1.65)) ** 3,
        tilt: Math.max(-1, Math.min(1, swing)) * (1 - t) ** 2,
      });
      animation.current = t < 1 ? requestAnimationFrame(tick) : null;
    };
    tick(start);
  }

  function cancel() {
    if (!drag.current) return;
    suppress.current = true;
    settle(0);
  }

  return (
    <div className="w-full text-ink">
      <button type="button" aria-label={zh ? "左右拖动画片，点按切到下一张" : "Drag left or right, or press for the next print"}
        className="relative block w-full touch-pan-y select-none overflow-hidden rounded-lg outline-offset-2 focus-visible:outline-2"
        style={{ aspectRatio: "2/1", cursor: drag.current ? "grabbing" : "grab" }}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || drag.current) return;
          stop();
          suppress.current = false;
          drag.current = { id: e.pointerId, start: e.clientX, offset: pose.offset, moved: false };
          e.currentTarget.focus({ preventScroll: true });
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.start;
          if (Math.abs(dx) >= 3) d.moved = true;
          if (reduced) return;
          const offset = Math.max(-1, Math.min(1, d.offset + dx / (e.currentTarget.getBoundingClientRect().width * .34)));
          setPose({ offset, tilt: Math.max(-1, Math.min(1, dx / 80)) });
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.start;
          suppress.current = d.moved || Math.abs(dx) >= 3;
          drag.current = null;
          if (suppress.current) settle(galleryStep(dx));
        }}
        onBlur={cancel} onPointerCancel={cancel} onLostPointerCapture={cancel}
        onKeyDown={(e) => {
          if (e.key === "Escape") cancel();
          if (drag.current) return;
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            settle(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        onClick={(e) => { if (!drag.current && (!e.detail || !suppress.current)) settle(1); }}>
        <span aria-hidden className="absolute inset-x-0 top-[5%] h-px bg-current opacity-50" />
        {names.map((_, index) => {
          // A card wraps only after both it and its string are outside the frame.
          const raw = index - selected + pose.offset;
          const slot = raw - count * Math.round(raw / count);
          const distance = Math.min(1, Math.abs(slot));
          return (
            <span key={index} aria-hidden className="absolute top-[5%] w-[27%] origin-top"
              style={{
                left: 50 + slot * 34 + "%",
                transform: `translateX(-50%) rotate(${pose.tilt * angle * (1 - .14 * distance)}deg)`,
                opacity: 1 - .28 * distance,
              }}>
              <span className="absolute left-1/2 top-0 size-1.5 -translate-1/2 rounded-full bg-ink" />
              <span className="mx-auto block w-px bg-ink" style={{ height: 0, paddingBottom: "23%" }} />
              <span className="block origin-top rounded-md shadow-md" style={{ transform: `scale(${1 - .12 * distance})` }}>
                <Poster index={index} />
              </span>
            </span>
          );
        })}
      </button>
      <span className="mt-2 flex items-center justify-center gap-3 text-xs font-medium" role="status">
        {names[selected]} <span className="font-mono text-muted">{selected + 1} / {count}</span>
      </span>
    </div>
  );
}
