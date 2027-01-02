"use client";

import { scrollImageZoomDefaults as defaults } from "../../content/effects/scroll-image-zoom/constants";
import { sceneLabels } from "../../content/effects/shared/scroll";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollImageZoom } from "./ScrollImageZoom";

function Lighthouse({ title }: { title: string }) {
  return (
    <svg role="img" aria-label={title} viewBox="0 0 480 288"
      preserveAspectRatio="xMidYMid slice" className="block size-full">
      <rect width="480" height="288" fill="#78c9ec" />
      <circle cx="192" cy="109" r="69" fill="#fff3c2" />
      <g fill="#eef9ed">
        <path d="M-4 88h126l-28 -6 -7 -10 -12 2 -17 -17 -17 2 -8 17 -18 3z" />
        <path d="M309 99h177V52l-28 13 -9 14 -18 -6 -28 4 -16 12 -15 -3 -12 8z" />
        <path d="M116 124h106l-45 -4 -25 -10 -9 10z" />
      </g>
      <path d="M0 159 76 135 97 142 128 135 210 171H0Z" fill="#4596b9" />
      <path fill="#147eb3" d="M0 163H480V288H0Z" />
      <path fill="#064775" d="M0 203 83 193 125 199 157 214 221 214 214 260 0 288Z" />
      {Array.from({ length: 42 }, (_, i) => (
        <path key={i} d={`M${(i * 137) % 270 - 15} ${167 + i * 2.8}h${8 + (i * 23) % 44}`}
          stroke={i % 3 === 0 ? "#fffaca" : "#5bcee0"} strokeWidth={i % 3 + 1} />
      ))}
      <path fill="#ffb258" d="M111 288 159 233 200 218 214 192 241 175 281 168 311 143 487 107V288Z" />
      <path fill="#c95337" d="M105 288 159 233 213 210 185 236 220 231 246 185 305 167 297 193 418 152 480 156V288Z" />
      <path fill="#452e42" d="M146 288 215 259 239 225 253 231 278 198 330 182 313 213 400 189 480 142V288Z" />
      <path fill="#173e49" d="M213 192 237 164 275 157 323 133 380 131 480 87V136L360 153 318 150 287 174Z" />
      <g transform="translate(265 0)">
        <path fill="#fff6dd" d="M-13 81H13L24 164H-24Z" />
        <path fill="#ec412a" d="M-15 96H15L18 117H-18ZM-20 134H20L23 153H-23Z" />
        <path fill="#303e64" opacity=".27" d="M5 81H13L24 164H9Z" />
        <path fill="#1b3047" d="M-20 78H20V84H-20ZM-14 59H14V79H-14ZM-4 119H3V130H-4ZM-4 150H3V164H-4Z" />
        <path fill="#ffe991" d="M-11 63H-1V75H-11ZM2 63H10V75H2Z" />
        <path fill="#d93a26" d="M-18 59 0 45 18 59Z" />
        <path stroke="#17344a" strokeWidth="2" d="M0 39V48M-20 79V71M20 79V71" />
      </g>
      <path fill="none" stroke="#143c52" strokeWidth="2.5" d="m142 77 11 4 8 -8m18 -14 8 3 5 -6m-15 40 6 1 4 -5" />
      <path fill="#102c42" d="M193 288 279 262 311 230 354 231 402 181 480 162V288Z" />
    </svg>
  );
}

export const ScrollImageZoomDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <ScrollImageZoom
    compact={compact}
    label={sceneLabels[locale]}
    start={readNumber(params, "start", defaults.start)}
    radius={readNumber(params, "radius", defaults.radius)}
    distance={readNumber(params, "distance", defaults.distance)}
  >
    <Lighthouse title={locale === "zh" ? "海岬上的红白灯塔" : "A red and white lighthouse on the cape"} />
  </ScrollImageZoom>
);
