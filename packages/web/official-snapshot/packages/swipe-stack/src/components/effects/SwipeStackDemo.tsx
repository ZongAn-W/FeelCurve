"use client";

import { SWIPE } from "../../content/effects/swipe-stack/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SwipeStack } from "./SwipeStack";

const editions = [
  {
    zh: "日出",
    en: "Sunrise",
    paper: "#FFBB68",
    ink: "#311D33",
    scene: (
      <>
        <circle cx="131" cy="99" r="66" fill="#F34D32" />
        <path d="M0 80q71 6 180 108H0z" fill="#FF8552" />
        <path d="M0 154q65-5 110-35 41-28 130-34v115H0z" fill="#B03B36" />
        <path d="M0 118c35 9 61 38 115 43s92-20 125-14v53H0z" />
        <path
          d="m51 56 12 4 8-7m-46-2 9 3 5-6m18 24 6 3 5-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </>
    ),
  },
  {
    zh: "潮汐",
    en: "Tides",
    paper: "#70DACE",
    ink: "#113757",
    scene: (
      <>
        <circle cx="160" cy="73" r="43" fill="#FEEDB6" />
        <path d="M0 89q56 49 124 17t116-26v120H0z" fill="#2189AE" />
        <path d="M0 118q58-27 136 14t104-10v78H0z" fill="#1A5C93" />
        <path d="M0 168q68-58 137-14t103-16v62H0z" />
        <path d="m87 57-35 47h35zm6 14 16 33H93z" fill="#FFF5D2" />
        <path d="M51 108h63l-11 10H63z" />
      </>
    ),
  },
  {
    zh: "山脊",
    en: "Ridge",
    paper: "#C3BBFF",
    ink: "#292350",
    scene: (
      <>
        <circle cx="80" cy="81" r="28" fill="#FBF0E6" />
        <path d="M0 154 77 88l22 17 63-75 78 87v83H0z" fill="#7B70D4" />
        <path d="m109 93 53-63 41 46-33-16-4 11-12-10-14 26 2-14z" fill="#F1EBFF" />
        <path d="m0 80 98 67 37-24 17 10 88-54v121H0z" fill="#4C4898" />
        <path d="m0 140 92 26 148-37v71H0z" />
      </>
    ),
  },
];

export const SwipeStackDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <SwipeStack
    label={
      locale === "zh"
        ? "左右滑动、点击或按方向键换一张"
        : "Swipe, click, or press an arrow key for the next card"
    }
    className={`relative block aspect-[6/5] cursor-grab touch-pan-y rounded-2xl outline-offset-4 select-none focus-visible:outline-2 active:cursor-grabbing ${compact ? "w-[58%] max-w-[168px]" : "w-[76%] max-w-[252px]"}`}
    angle={readNumber(params, "angle", SWIPE.angle)}
    gap={readNumber(params, "gap", SWIPE.gap)}
    scale={readNumber(params, "scale", SWIPE.scale)}
    distance={readNumber(params, "distance", SWIPE.distance)}
    velocity={readNumber(params, "velocity", SWIPE.velocity)}
    damping={readNumber(params, "damping", SWIPE.damping)}
    cards={editions.map((card, i) => ({
      label: card[locale],
      content: (
        <span
          className="relative block h-full w-full"
          style={{ color: card.ink, background: card.paper }}
        >
          <svg
            className="absolute inset-0 size-full"
            viewBox="0 0 240 200"
            fill="currentColor"
            preserveAspectRatio="xMidYMid slice"
          >
            {card.scene}
          </svg>
          <span className="absolute inset-x-[7%] top-[7%] flex items-center justify-between text-xs font-semibold">
            {card[locale]}
            <span className="font-mono text-[10px]">
              {i + 1} / {editions.length}
            </span>
          </span>
        </span>
      ),
    }))}
  />
);
