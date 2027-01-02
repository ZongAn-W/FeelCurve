"use client";

import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing } from "./motion-kit";

type Props = { zh: boolean; flipMs: number; stagger: number; chars: number };

export function SplitFlapBoard({ zh, flipMs, stagger, chars }: Props) {
  const reduced = useReducedMotion();
  const phrases = [
    ["WAVE", "FLOW", "MOVE", "LOOP"],
    ["DRIFT", "GLIDE", "FLOAT", "SLIDE"],
    ["MOTION", "SPRING", "RIPPLE", "BOUNCE"],
    ["STRETCH", "SHIMMER", "GLIMMER", "DYNAMIC"],
    ["MOVEMENT", "GRADIENT", "PARTICLE", "ROTATION"],
  ][chars - 4];
  const [state, setState] = useState({ index: 0, previous: 0, turn: 0 });
  const fit = (phrase: string) => phrase.slice(0, chars).padEnd(chars, " ");
  const current = fit(phrases[state.index]);
  const previous = fit(phrases[state.previous]);
  const animate = !reduced && state.turn > 0 && current !== previous;
  const advance = () => {
    setState((old) => ({
      index: (old.index + 1) % phrases.length,
      previous: old.index,
      turn: old.turn + 1,
    }));
  };
  return (
    <div className="flex w-full flex-col items-center py-5">
      <button
        type="button"
        aria-label={`${zh ? "翻页字牌，当前显示" : "Split flap board, showing"} ${current.trim()}`}
        className={`flex w-full items-center justify-center gap-1 rounded-[14px] outline-none ${focusRing}`}
        style={{ background: "#111417", padding: 9, containerType: "inline-size", boxShadow: "0 8px 18px #0003" }}
        onClick={advance}
      >
        {Array.from({ length: chars }, (_, index) => (
          <span
            key={`${state.turn}-${index}`}
            aria-hidden
            className="relative block flex-1 overflow-hidden rounded-[5px] border border-white/10 bg-[linear-gradient(#383a3e,#2d2d2e_50%,#1f2024_50%,#363639)] text-[#ffd06a] shadow-sm"
            style={{ height: 58, perspective: 260 }}
          >
            {/* Fixed halves sit behind the two faces of the hinged flap. */}
            <span className="absolute inset-0 grid place-items-center font-mono text-[min(11cqw,32px)] font-bold"
              style={{ clipPath: animate ? "inset(0 0 50%)" : undefined }}>
              {current[index]}
            </span>
            {animate && (
              <>
                <span className="absolute inset-0 grid place-items-center font-mono text-[min(11cqw,32px)] font-bold"
                  style={{ clipPath: "inset(50% 0 0)" }}>
                  {previous[index]}
                </span>
                <span
                  className="absolute inset-0 block"
                  style={{
                    transformStyle: "preserve-3d",
                    animation: `fc-flap-turn ${flipMs}ms ease-in-out ${index * stagger}ms both`,
                  }}
                >
                  <span className="absolute inset-0 grid place-items-center bg-[#333539] font-mono text-[min(11cqw,32px)] font-bold"
                    style={{ clipPath: "inset(0 0 50%)", backfaceVisibility: "hidden" }}>
                    {previous[index]}
                  </span>
                  <span className="absolute inset-0 grid place-items-center bg-[#27282c] font-mono text-[min(11cqw,32px)] font-bold"
                    style={{ clipPath: "inset(50% 0 0)", backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}>
                    {current[index]}
                  </span>
                </span>
              </>
            )}
            <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/50" />
          </span>
        ))}
      </button>
      <span role="status" aria-live="polite" className="sr-only">{current.trim()}</span>
      <style>{"@keyframes fc-flap-turn { from { transform: rotateX(0deg); } to { transform: rotateX(180deg); } }"}</style>
    </div>
  );
}
