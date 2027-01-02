"use client";

import { useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { focusRing } from "./motion-kit";

type Props = { zh: boolean; duration: number; thickness: number; skew: number };

export function TextStickerHighlight({ zh, duration, thickness, skew }: Props) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);
  const phrase = zh ? "免费试用 14 天" : "Start your free trial";
  return (
    <div className="flex w-full flex-col items-center justify-center rounded-[12px] bg-[#f8f5e8] py-12 text-[#302710]" style={{ containerType: "inline-size", backgroundImage: "repeating-linear-gradient(transparent 0 25px,#5477942a 25px 26px)" }}>
      <span
        tabIndex={0}
        className={`relative inline-block whitespace-nowrap rounded px-2 text-[9cqw] font-semibold leading-none outline-none ${focusRing}`}
        onPointerEnter={() => setActive(true)}
        onPointerLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
      >
        <span
          aria-hidden
          className="absolute -left-0.5 -right-0.5 bottom-[-4px] origin-left rounded-[3px]"
          style={{
            height: `${thickness}%`,
            backgroundColor: "#fdd544",
            transform: `skew(${skew}deg) scaleX(${active ? 1 : 0})`,
            transition: reduced ? "none" : `transform ${duration}ms cubic-bezier(.3,1,.4,1)`,
          }}
        />
        <span className="relative z-10">{phrase}</span>
      </span>
    </div>
  );
}
