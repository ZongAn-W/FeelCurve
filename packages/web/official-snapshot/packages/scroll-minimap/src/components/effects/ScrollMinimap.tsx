"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

const prints = [
  { zh: "日食", en: "Eclipse", paper: "#ffc449", ink: "#9c2d38" },
  { zh: "回声", en: "Echo", paper: "#bbb0ff", ink: "#392897" },
  { zh: "潮汐", en: "Tide", paper: "#8edbc8", ink: "#044f65" },
  { zh: "折光", en: "Prism", paper: "#ffa486", ink: "#842c55" },
];

function Print({ index }: { index: number }) {
  const { paper, ink } = prints[index];
  return (
    <svg aria-hidden viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice"
      className="size-full rounded-[inherit]" style={{ background: paper }} fill={ink}>
      {index === 0 && <>
        <circle cx="121" cy="90" r="72" />
        <circle cx="179" cy="90" r="72" fill="#fff0ce" />
        {Array.from({ length: 19 }, (_, i) => {
          const y = (i - 9) * 7;
          const edge = Math.sqrt(72 ** 2 - y ** 2) - 29;
          return <path key={i} stroke={ink} strokeWidth="3.5" d={`M${150 - edge} ${90 + y}h${2 * edge}`} />;
        })}
      </>}
      {index === 1 && Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x="75" y="15" width="150" height="150" rx="28" fill="none"
          stroke={ink} strokeWidth="4" transform={`translate(150 90) rotate(${i * 6}) scale(${1 - i * .055}) translate(-150 -90)`} />
      ))}
      {index === 2 && Array.from({ length: 24 }, (_, i) => (
        <path key={i} fill="none" stroke={ink} strokeWidth="4"
          d={`M0 ${i * 8} C94 ${i * 3 - 96} 200 ${i * 3 + 206} 300 ${i * 8 - 32}`} />
      ))}
      {index === 3 && Array.from({ length: 28 }, (_, i) => (
        <path key={i} d="M150 90 148 0 163 0Z" transform={`rotate(${i * 360 / 28} 150 90)`} />
      ))}
    </svg>
  );
}

export function ScrollMinimap({ zh, compact, width, duration }: {
  zh: boolean;
  compact?: boolean;
  width: number;
  duration: number;
}) {
  const reduced = useReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const [page, setPage] = useState(0);
  const height = compact ? 172 : 256;
  const title = (i: number) => prints[i][zh ? "zh" : "en"];

  function stop() {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }
  useEffect(() => stop, [duration, reduced, height]);

  function jump(i: number) {
    const el = viewport.current;
    if (!el) return;
    stop();
    const start = el.scrollTop;
    const delta = el.clientHeight * i - start;
    if (reduced || !duration || !delta) {
      el.scrollTop = el.clientHeight * i;
      return;
    }
    const then = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - then) / duration));
      el.scrollTop = start + delta * (1 - (1 - t) ** 3);
      frame.current = t < 1 ? requestAnimationFrame(tick) : null;
    };
    frame.current = requestAnimationFrame(tick);
  }

  return (
    <div className="flex w-full items-stretch gap-3 text-ink" style={{ height }}
      onWheelCapture={stop} onPointerDownCapture={stop} onKeyDownCapture={stop}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) stop(); }}>
      <div ref={viewport} tabIndex={0} role="region" aria-label={zh ? "版画集" : "Print collection"}
        className="min-w-0 flex-1 overflow-y-auto rounded-xl bg-surface-3 shadow-md outline-offset-4 [scrollbar-width:none] focus-visible:outline-2"
        onScroll={(e) => {
          const el = e.currentTarget;
          setPage(Math.max(0, Math.min(prints.length - 1, el.scrollTop / el.clientHeight)));
        }}>
        {prints.map((print, i) => (
          <figure key={print.en} className="flex h-full flex-col gap-1 p-2">
            <div className="min-h-0 flex-1 rounded-lg"><Print index={i} /></div>
            <figcaption className="flex justify-between px-1 pt-1 text-xs font-semibold">
              {title(i)}
              <span className="font-mono font-normal text-muted">{i + 1} / {prints.length}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="relative grid shrink-0" style={{ width, gridTemplateRows: `repeat(${prints.length}, minmax(0, 1fr))` }}>
        {prints.map((print, i) => (
          <button type="button" key={print.en} aria-label={title(i)}
            aria-current={Math.round(page) === i ? "true" : undefined}
            className="min-h-0 cursor-pointer rounded-md p-1 opacity-55 transition-opacity hover:opacity-100 focus-visible:outline-2 aria-current:opacity-100 motion-reduce:transition-none"
            onClick={() => jump(i)}>
            <span className="block size-full overflow-hidden rounded"><Print index={i} /></span>
          </button>
        ))}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 rounded-md border-2 border-ink"
          style={{ height: 100 / prints.length + "%", transform: `translateY(${page * 100}%)` }} />
      </div>
    </div>
  );
}
