"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";

export function finishCut(percent: number, threshold: number) {
  return percent >= threshold;
}

function Bouquet() {
  return (
    <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 360 216" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="216" fill="#ffdeb1" />
      <ellipse cx="180" cy="199" rx="81" ry="5" fill="#ebac7c" />
      <path d="M180 170Q143 90 107 81M184 160L177 52M173 163Q200 109 244 76" fill="none" stroke="#166854" strokeWidth="4" />
      <path d="M166 143Q87 145 84 108Q138 106 166 143M188 141Q214 95 276 109Q255 144 188 141M177 115Q135 88 145 67Q172 76 177 115" fill="#168267" />
      {[[106, 74, "#ff673a"], [181, 54, "#ed465b"], [247, 75, "#ff9827"]].map(([x, y, fill]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx="0" cy="-22" rx="10" ry="17" fill={String(fill)} transform={`rotate(${40 * i})`} />)}
          <circle r="13" fill="#462654" />
          <circle r="7" fill="#feda5b" />
        </g>
      ))}
      <path d="M142 128H218L209 194Q180 204 151 194Z" fill="#3945ac" />
      {[0, 1, 2, 3].map(i => (
        <path key={i} d={`M${155 + i * 17} 132l${6 - i * 4} 59`} stroke="#aebdff" strokeWidth="5" />
      ))}
    </svg>
  );
}

export function ScissorReveal({ zh, threshold, duration }: {
  zh: boolean;
  threshold: number;
  duration: number;
}) {
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const frame = useRef(0);
  const drag = useRef<{ id: number; start: number; range: number; moved: boolean } | null>(null);
  const suppress = useRef(false);
  const button = useRef<HTMLButtonElement>(null);

  function reset() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    drag.current = null;
    setProgress(0);
    setOpen(false);
    setPlaying(false);
  }

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && frame.current) reset();
    });
    observer.observe(button.current!);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  function play(from: number, complete: boolean) {
    cancelAnimationFrame(frame.current);
    const target = complete ? 1 : 0;
    const start = performance.now();
    function tick(now: number) {
      const t = reduced ? 1 : Math.max(0, Math.min(1, (now - start) / duration));
      const cut = complete ? Math.min(1, t / .72) : Math.min(1, t / .35);
      setProgress(from + (target - from) * cut);
      if (t < 1 && (complete || cut < 1)) frame.current = requestAnimationFrame(tick);
      else {
        frame.current = 0;
        setOpen(complete);
        setPlaying(false);
      }
    }
    setPlaying(true);
    tick(start);
  }

  function cancel() {
    if (!drag.current && !frame.current) return;
    suppress.current = true;
    reset();
  }

  // The slit ends at the blade pivot, 26 units into a 56-unit icon.
  const x = 10 + progress * 80;
  const cutY = Math.min(1, progress * 1.45) * 10;
  const lift = playing && progress === 1;
  const slide = !reduced && lift ? `transform ${duration * .28}ms ease-in` : "none";
  const action = zh ? "向右剪开" : "Cut to the right";
  return (
    <button type="button" ref={button} aria-pressed={open} aria-label={open ? (zh ? "重新封好" : "Reseal") : action}
      className="relative block w-full touch-pan-y cursor-pointer select-none overflow-hidden rounded-2xl text-ink shadow-md outline-offset-4 focus-visible:outline-2"
      style={{ aspectRatio: "5/3" }}
      onPointerDown={e => {
        if (!e.isPrimary || drag.current || e.button !== 0) return;
        suppress.current = playing;
        if (open || playing) return;
        e.currentTarget.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { id: e.pointerId, start: e.clientX, range: e.currentTarget.getBoundingClientRect().width * .78, moved: false };
      }}
      onPointerMove={e => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.start;
        if (Math.abs(dx) >= 3) d.moved = true;
        setProgress(Math.max(0, Math.min(1, dx / d.range)));
      }}
      onPointerUp={e => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        drag.current = null;
        const dx = e.clientX - d.start;
        suppress.current = d.moved || Math.abs(dx) >= 3;
        if (suppress.current) {
          const value = Math.max(0, Math.min(1, dx / d.range));
          play(value, finishCut(value * 100, threshold));
        }
      }}
      onPointerCancel={cancel} onLostPointerCapture={() => { if (drag.current) cancel(); }}
      onBlur={cancel}
      onKeyDown={e => {
        if (e.key === "Escape") cancel();
        if (e.repeat && (e.key === " " || e.key === "Enter")) e.preventDefault();
      }}
      onClick={e => {
        if (playing || drag.current || (e.detail && suppress.current)) return;
        if (open) reset();
        else play(0, true);
      }}>
      <Bouquet />
      {[true, false].map(top => (
        <span key={String(top)} aria-hidden className="absolute inset-0"
          style={{
            background: top ? "linear-gradient(145deg,#6554d3,#4647b5)" : "linear-gradient(145deg,#5856cc,#363994)",
            clipPath: top
              ? `polygon(0 0,100% 0,100% 50%,${x}% 50%,0 ${50 - cutY}%)`
              : `polygon(0 ${50 + cutY}%,${x}% 50%,100% 50%,100% 100%,0 100%)`,
            transform: `translateY(${lift || open ? top ? -55 : 55 : 0}%)`,
            transition: slide,
          }}>
          <svg className="absolute inset-0 size-full" viewBox="0 0 360 216" fill="none" stroke="#fff5">
            <path d="M0 0L180 130L360 0M0 216L167 82Q180 72 193 82L360 216" strokeWidth="2" />
            <path d="M0 0L180 130L360 0" fill="#ffffff12" stroke="none" />
          </svg>
        </span>
      ))}
      {open ? (
        <span className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-full bg-surface text-xl">↺</span>
      ) : (
        <span aria-hidden className="absolute inset-0 text-white" style={{ opacity: lift ? 0 : 1 }}>
          <span className="absolute top-1/2 right-0 border-t-2 border-dashed border-white/70" style={{ left: x + "%" }} />
          <svg viewBox="0 0 56 44" className="absolute top-1/2 w-[16%] -translate-y-1/2"
            style={{ left: x + "%", transform: "translateX(-46.43%)", filter: "drop-shadow(0 2px 2px #11153b77)" }}>
            {[-1, 1].map(sign => (
              <g key={sign} transform={`rotate(${sign * (17 + 7 * Math.cos(progress * Math.PI * 14))} 26 22)`}>
                <path d="M13 22H53L48 25H23Z" fill={sign === 1 ? "#dfe5ff" : "#fff"} />
                <circle cx="11" cy="22" r="6" stroke="#ffd05e" strokeWidth="4" fill="#4544aa" />
              </g>
            ))}
            <circle cx="26" cy="22" r="2" fill="#392849" />
          </svg>
          <span className="absolute inset-x-0 bottom-[15%] text-xs font-semibold tabular-nums">
            {progress > 0 ? Math.round(progress * 100) + "%" : action + " →"}
          </span>
        </span>
      )}
    </button>
  );
}
