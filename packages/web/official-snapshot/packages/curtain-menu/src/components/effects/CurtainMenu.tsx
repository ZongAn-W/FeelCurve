"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

const places = [
  ["海岸", "Coast", "#ffa66a", "#ffdf9f", "#e36045", "#563969", "#202d58"],
  ["群山", "Peaks", "#a5c9fb", "#fff3ed", "#917cce", "#594ca3", "#203767"],
  ["松林", "Forest", "#c3e2b6", "#fff5b3", "#72ae82", "#216968", "#0d3f50"],
];

function View({ index }: { index: number }) {
  const [, , sky, sun, far, near, ink] = places[index];
  return (
    <svg viewBox="0 0 360 216" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 size-full">
      <rect width="360" height="216" fill={sky} />
      <circle cx={index === 0 ? 219 : 156} cy={index === 2 ? 80 : 95} r="54" fill={sun} />
      {index === 0 && <>
        <path fill={far} d="M0 137L45 98L94 123L137 120L184 147L316 107L360 124V216H0Z" />
        <path fill={near} d="M0 142H360V216H0Z" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} fill={sun} y={145 + 5 * i} x={184 + i % 3 * 8} width={71 - i * 3} height="1.5" />
        ))}
        <path d="M265 160L277 128V160ZM279 160V139L288 160ZM263 162H291L285 166H269Z" fill={ink} />
        <path d="M0 79L47 97L80 155L166 191L189 216H0ZM360 135L332 144L317 184L247 216H360Z" fill={ink} />
      </>}
      {index === 1 && <>
        <path fill={far} d="M0 157L93 56L135 105L187 41L313 153L360 118V216H0Z" />
        <path fill={sun} d="M148 89L187 41L245 93L202 76L207 92L181 66Z" />
        <path fill={near} d="M0 168L78 109L119 142L178 98L213 112L272 68L360 156V216H0Z" />
        <path fill={ink} d="M0 137L95 173L178 188L307 116L360 130V216H0Z" />
      </>}
      {index === 2 && <>
        <path fill={far} d="M0 97Q60 68 152 137Q250 49 360 84V216H0Z" />
        {[near, ink].map((color, row) => (
          <g key={row} fill={color}>
            {Array.from({ length: 23 }, (_, i) => (
              <path key={i} transform={`translate(${17 * i} 218) scale(${.53 + (i * 13 % 9) / 18 - row * .27 + Math.abs(i - 10) * .042})`}
                d="M-36 0L-16 -47H-28L-10 -87H-17L0 -138L17 -87H10L28 -47H16L36 0Z" />
            ))}
          </g>
        ))}
      </>}
      <path d="M87 68q7 -1 10 5q4 -7 12 -8M114 51q5 0 8 4q2 -5 8 -5" fill="none" stroke={ink} strokeWidth="2" />
    </svg>
  );
}

export function CurtainMenu({ zh, stagger, duration }: {
  zh: boolean;
  stagger: number;
  duration: number;
}) {
  const reduced = useReducedMotion();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState(0);
  const label = (i: number) => places[i][zh ? 0 : 1];
  const ms = reduced ? 0 : duration;
  const motion = `${ms}ms cubic-bezier(.22,.68,.17,1)`;

  useEffect(() => {
    if (open) items.current[selected]?.focus({ preventScroll: true });
  }, [open, selected]);

  function close(restore = true) {
    setOpen(false);
    if (restore) trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div className="relative w-full overflow-hidden rounded-2xl text-ink shadow-md"
      style={{ aspectRatio: "5 / 3", minHeight: 168 }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) close(false); }}
      onKeyDown={e => {
        if (!open) return;
        if (e.key === "Escape") {
          e.preventDefault();
          close();
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          const i = items.current.findIndex(n => n === document.activeElement);
          const next = i < 0 ? selected : (i + (e.key === "ArrowDown" ? 1 : -1) + places.length) % places.length;
          items.current[next]?.focus({ preventScroll: true });
        }
      }}>
      <View index={selected} />
      <span role="status" className="absolute bottom-3 left-4 text-xl font-bold text-white">{label(selected)}</span>
      <button ref={trigger} type="button" aria-controls={id} aria-expanded={open}
        aria-label={open ? (zh ? "关闭菜单" : "Close menu") : (zh ? "打开菜单" : "Open menu")}
        className="absolute top-2 right-2 z-10 grid size-10 cursor-pointer place-items-center rounded-full text-ink shadow-sm focus-visible:outline-2"
        style={{ background: "var(--demo-panel, #25283a)" }}
        onClick={() => {
          if (open) return close();
          setPreview(selected);
          setOpen(true);
        }}>
        <svg width="21" height="21" viewBox="0 0 20 20" aria-hidden stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d={open ? "M4 4L16 16M16 4L4 16" : "M2 7H18M2 13H18"} />
        </svg>
      </button>
      <div id={id} inert={!open} aria-hidden={!open}
        className="absolute inset-0 flex items-center justify-between gap-2 bg-surface-3 px-[7%] pt-8"
        style={{ clipPath: `inset(0 0 ${open ? 0 : 100}% 0)`, transition: `clip-path ${motion}` }}>
        <div className="flex w-[48%] flex-col">
          {places.map((place, i) => (
            <button type="button" key={place[1]} ref={el => { items.current[i] = el; }}
              aria-current={selected === i ? "true" : undefined}
              className="flex min-h-9 cursor-pointer items-center justify-between rounded-sm text-left text-xl font-semibold focus-visible:outline-2"
              style={{
                color: preview === i ? "var(--color-ink)" : "var(--color-muted)",
                transform: `translateY(${open || reduced ? 0 : -15}px)`,
                opacity: open ? 1 : 0,
                transition: `transform ${motion}, opacity ${motion}`,
                transitionDelay: open && !reduced ? i * stagger + "ms" : "0ms",
              }}
              onFocus={() => setPreview(i)}
              onPointerEnter={() => setPreview(i)}
              onClick={() => { setSelected(i); close(); }}>
              {label(i)}
              <span aria-hidden style={{ opacity: preview === i ? 1 : 0 }}>↗</span>
            </button>
          ))}
        </div>
        <div data-preview-index={preview} className="relative aspect-square w-[39%] overflow-hidden rounded-lg">
          {places.map((place, i) => (
            <span key={place[1]} className="absolute inset-0" style={{
              transition: `opacity ${ms / 2}ms`, opacity: preview === i ? 1 : 0,
            }}><View index={i} /></span>
          ))}
        </div>
      </div>
    </div>
  );
}
