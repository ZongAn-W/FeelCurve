"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing } from "./motion-kit";

type Props = { zh: boolean; flipMs: number; perspective: number; lift: number };

export function FlipCardReveal({ zh, flipMs, perspective, lift }: Props) {
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const card = useRef<HTMLSpanElement>(null);
  const animation = useRef<Animation | null>(null);
  const turn = () => {
    setFlipped((value) => !value);
    if (!reduced && card.current) {
      animation.current?.cancel();
      animation.current = card.current.animate(
        [
          { transform: "translateY(0)" },
          { transform: `translateY(-${lift}px)`, offset: 0.5 },
          { transform: "translateY(0)" },
        ],
        { duration: flipMs, easing: "ease-in-out" },
      );
    }
  };
  return (
    <div className="flex w-full flex-col items-center gap-3 py-1">
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={flipped ? (zh ? "卡片背面，点按翻回正面" : "Card back. Press to show the front") : zh ? "卡片正面，点按查看背面" : "Card front. Press to see the back"}
        className={`relative w-full max-w-[300px] rounded-2xl outline-none ${focusRing}`}
        style={{ height: 170, perspective }}
        onClick={turn}
        onKeyDown={(event) => {
          if (flipped && event.key === "Escape") {
            event.preventDefault();
            turn();
          }
        }}
      >
        <span ref={card} className="absolute inset-0 block" style={{ transformStyle: "preserve-3d" }}>
          <span
            aria-hidden={flipped}
            className="absolute inset-0 flex flex-col justify-between rounded-2xl overflow-hidden bg-[#2731af] p-5 text-left text-white"
            style={{
              backfaceVisibility: "hidden",
              transform: `rotateY(${flipped ? 180 : 0}deg)`,
              transition: reduced ? "none" : `transform ${flipMs}ms cubic-bezier(.3,.8,.3,1)`,
            }}
          >
            <svg aria-hidden viewBox="0 0 160 160" className="absolute -right-10 -top-10 size-[166px]">
              {Array.from({ length: 22 }, (_, i) => (
                <ellipse key={i} cx="80" cy="80" rx="33" ry="76" transform={`rotate(${i*6} 80 80)`} fill="none" stroke={`hsl(${165 + i*2} 96% 74%)`} strokeWidth="1.3"/>
              ))}
            </svg>
            <span className="font-semibold">FeelCurve</span>
            <span className="relative">
              <span className="block text-2xl font-semibold">{zh ? "林知夏" : "Maya Lin"}</span>
              <span className="mt-1 block text-xs">{zh ? "动效设计师" : "Motion designer"}</span>
            </span>
          </span>
          <span
            aria-hidden={!flipped}
            className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 text-left"
            style={{
              backfaceVisibility: "hidden",
              transform: `rotateY(${flipped ? 0 : -180}deg)`,
              transition: reduced ? "none" : `transform ${flipMs}ms cubic-bezier(.3,.8,.3,1)`,
            }}
          >
            <span className="text-[11px] font-medium text-indigo-500">{zh ? "联系方式" : "Contact"}</span>
            <span>
              <span className="block text-base font-semibold">{zh ? "联系林知夏" : "Contact Maya Lin"}</span>
              <span className="mt-2 block text-xs leading-relaxed text-muted">hello@feelcurve.example</span>
            </span>
            <span className="text-[11px] text-muted">{zh ? "再点一次翻回正面" : "Tap again to return"}</span>
          </span>
        </span>
      </button>
    </div>
  );
}
