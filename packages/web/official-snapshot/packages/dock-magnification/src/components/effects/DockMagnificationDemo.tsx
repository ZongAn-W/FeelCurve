"use client";

import { useState } from "react";
import { DOCK } from "../../content/effects/dock-magnification/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { DockMagnification } from "./DockMagnification";

const tools = [
  {
    zh: "画笔",
    en: "Brush",
    color: "#2665DF",
    art: (
      <>
        <path d="M19 32C22 25 42 8 47 10c2 4-13 24-20 27z" />
        <path d="M25 39c-1 9-12 7-17 6 6-2 4-9 10-10z" />
      </>
    ),
  },
  {
    zh: "色板",
    en: "Swatches",
    color: "#FFB430",
    art: (
      <>
        <rect x="11" y="11" width="19" height="34" rx="4" fill="#FFE785" />
        <rect
          x="11"
          y="11"
          width="17"
          height="34"
          rx="4"
          transform="rotate(27 19 38)"
          fill="#F65738"
        />
        <rect x="11" y="11" width="15" height="34" rx="4" transform="rotate(64 19 38)" />
        <circle cx="19" cy="38" r="2.5" fill="#AA5419" />
      </>
    ),
  },
  {
    zh: "钢笔",
    en: "Pen",
    color: "#252533",
    art: (
      <>
        <path d="M13 43l6-22 13-5 9 9-5 13z" />
        <path d="M33 13l11 11 4-5L38 9z" fill="#B3FA69" />
        <path d="M13 43l14-14" stroke="#252533" strokeWidth="2" />
        <circle cx="27" cy="29" r="4" fill="#252533" />
      </>
    ),
  },
  {
    zh: "图层",
    en: "Layers",
    color: "#8658DF",
    art: (
      <>
        <path d="M8 37l20 10 20-10-20-10z" opacity=".45" />
        <path d="M8 28l20 10 20-10-20-10z" opacity=".7" />
        <path d="M8 19l20 10 20-10L28 9z" />
      </>
    ),
  },
  {
    zh: "橡皮擦",
    en: "Eraser",
    color: "#EE516D",
    art: (
      <g transform="rotate(37 28 28)">
        <rect x="17" y="9" width="22" height="38" rx="5" />
        <path d="M17 22h22v15H17z" fill="#FFABAE" />
        <path d="M17 22h22v5H17z" fill="#972F5C" />
      </g>
    ),
  },
];

export const DockMagnificationDemo: EffectModule["Demo"] = ({ params, locale }) => {
  const [selected, setSelected] = useState(2);
  return (
    <DockMagnification
      label={locale === "zh" ? "绘图工具" : "Drawing tools"}
      items={tools.map((tool) => ({
        label: tool[locale],
        icon: (
          <svg viewBox="0 0 56 56" fill="#fff" className="h-full w-full drop-shadow-sm">
            <rect width="56" height="56" rx="14" fill={tool.color} />
            {tool.art}
          </svg>
        ),
      }))}
      selected={selected}
      onSelect={setSelected}
      size={readNumber(params, "size", DOCK.size)}
      magnification={readNumber(params, "magnification", DOCK.magnification)}
      radius={readNumber(params, "radius", DOCK.radius)}
      stiffness={readNumber(params, "stiffness", DOCK.stiffness)}
      damping={readNumber(params, "damping", DOCK.damping)}
    />
  );
};
