"use client";

import { scrollCardStackDefaults as defaults } from "../../content/effects/scroll-card-stack/constants";
import { sceneLabels } from "../../content/effects/shared/scroll";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollCardStack } from "./ScrollCardStack";

const prints = [
  {
    zh: "回声", en: "Echo", ink: "#2d2155", paper: "#beb2ff",
    art: Array.from({ length: 10 }, (_, i) => (
      <ellipse key={i} cx={174 + 7 * i} cy="98" rx={91 - 5 * i} ry={91 - 6 * i}
        stroke="currentColor" strokeWidth="3.5" fill="none" />
    )),
  },
  {
    zh: "日蚀", en: "Eclipse", ink: "#531e1a", paper: "#ff9259",
    art: <>
      <circle cx="204" cy="90" r="84" fill="#fff1ac" />
      <circle cx="168" cy="117" r="78" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M80 ${118 + i * 7}h220`} stroke="#ff9259" strokeWidth={i * 0.5 + 1} />
      ))}
    </>,
  },
  {
    zh: "涟漪", en: "Ripples", ink: "#073e46", paper: "#76e1c7",
    art: Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M-20 ${80 + i * 10}q86 90 165 0t165 0`}
        fill="none" stroke="currentColor" strokeWidth="5" />
    )),
  },
];

export const ScrollCardStackDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <ScrollCardStack
    compact={compact}
    label={sceneLabels[locale]}
    gap={readNumber(params, "gap", defaults.gap)}
    scale={readNumber(params, "scale", defaults.scale)}
    distance={readNumber(params, "distance", defaults.distance)}
    cards={prints.map((print, i) => (
      <div key={print.en} className="relative size-full overflow-hidden rounded-xl"
        style={{ background: print.paper, color: print.ink }}>
        <svg aria-hidden className="absolute size-full" viewBox="0 0 300 180"
          preserveAspectRatio="xMaxYMax meet" fill="currentColor">
          {print.art}
        </svg>
        <div className="relative flex flex-col items-start gap-1 p-[5%]">
          <span className="font-mono text-xs">{i + 1} / {prints.length}</span>
          <strong className={`rounded-md px-1.5 -ml-1.5 ${compact ? "text-xl" : "text-2xl"}`}
            style={{ backgroundColor: print.paper }}>{print[locale]}</strong>
        </div>
      </div>
    ))}
  />
);
