"use client";

import type { ReactNode } from "react";
import { scrollParallaxDefaults as defaults } from "../../content/effects/scroll-parallax/constants";
import { sceneLabels } from "../../content/effects/shared/scroll";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollParallax } from "./ScrollParallax";

function layer(key: string, art: ReactNode) {
  return (
    <svg key={key} aria-hidden viewBox="0 0 440 264" preserveAspectRatio="xMidYMid slice"
      className="size-full overflow-visible">
      {art}
    </svg>
  );
}

function trees(count: number, base: number, size: number, color: string) {
  return Array.from({ length: count }, (_, i) => {
    const x = 440 * i / (count - 1);
    const h = size * (0.55 + 0.4 * Math.sin(i * 47) + Math.abs(x - 220) / 250);
    return (
      <path key={i} fill={color}
        transform={`translate(${x} ${base - Math.abs(x - 220) * 0.19}) scale(${(h / 100).toFixed(4)})`}
        d="M0 -100 -11 -59 -7 -61 -17 -34 -11 -37 -23 0H23L11 -37 17 -34 7 -61 11 -59Z" />
    );
  });
}

const scenery = [
  layer("sky", <>
    <rect x="-200" y="-150" width="840" height="700" fill="#ffcb91" />
    <circle cx="262" cy="79" r="49" fill="#fff5d0" />
    <path fill="#fff0c7" d="M42 49h121l-54 -5 -17 -8 -21 7zM308 67h120l-45 -7 -14 -9 -30 11z" />
    <path fill="#d88173" d="M-100 190 47 100 68 108 142 52 185 93 202 85 255 125 332 73 351 87 398 48 580 154V500H-100Z" />
    <path fill="#ffebc4" d="M83 97 142 52 185 93 156 78 162 91 139 73 122 94 126 78ZM286 105 332 73 351 87 329 81 323 93 318 88Z" />
    <path fill="none" stroke="#693e52" strokeWidth="2" d="m185 49 8 3 6 -6m11 -9 7 3 5 -5m-47 29 5 1 4 -4" />
  </>),
  layer("ridge", <>
    <path fill="#984d63" d="M-80 67 36 106 83 135 106 130 200 179 260 149 282 159 387 97 540 97V490H-80Z" />
    <path fill="#623d5c" d="M-50 110 69 166 108 156 225 205 314 175 373 148 550 104V490H-50Z" />
    <path fill="#ffac78" d="M145 205H343L191 228 324 264 224 280 79 234 247 210Z" />
  </>),
  layer("forest", <>
    {trees(56, 257, 37, "#423352")}
    <path fill="#423352" d="M-80 193 220 253 520 193V490H-80Z" />
    {trees(28, 297, 85, "#221f3e")}
    <path fill="#221f3e" d="M-80 230 220 290 520 230V490H-80Z" />
  </>),
];

export const ScrollParallaxDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <ScrollParallax
    compact={compact}
    label={sceneLabels[locale]}
    ratio={readNumber(params, "ratio", defaults.ratio)}
    travel={readNumber(params, "travel", defaults.travel)}
    lag={readNumber(params, "lag", defaults.lag)}
    distance={readNumber(params, "distance", defaults.distance)}
    title={locale === "zh" ? "夕阳下的雪峰、河谷和松林" : "Snowy peaks, a river valley, and pines at sunset"}
    layers={scenery}
  />
);
