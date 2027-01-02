"use client";

import { autoHideNavDefaults as defaults } from "../../content/effects/auto-hide-nav/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { AutoHideNav } from "./AutoHideNav";

const trails = [
  ["松林小径", "Pine Loop", "#5da894", "3.2"],
  ["落日山脊", "Sunset Ridge", "#e58352", "4.6"],
  ["月湾", "Moon Bay", "#7073be", "5.1"],
  ["白石峰", "White Peak", "#4485ba", "6.3"],
  ["枫叶谷", "Maple Valley", "#b75645", "7.5"],
  ["云杉林", "Spruce Woods", "#48827b", "8.4"],
  ["南山口", "South Pass", "#b77745", "9.7"],
  ["冰川湖", "Glacier Lake", "#6182b1", "12.4"],
  ["北坡", "North Slope", "#69629b", "15.8"],
] as const;

export const AutoHideNavDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <AutoHideNav
    compact={compact}
    label={locale === "zh" ? "徒步路线" : "Hiking trails"}
    threshold={readNumber(params, "threshold", defaults.threshold)}
    hideMs={readNumber(params, "hideMs", defaults.hideMs)}
    showMs={readNumber(params, "showMs", defaults.showMs)}
    navigation={
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <strong className="text-sm">{locale === "zh" ? "徒步路线" : "Hiking trails"}</strong>
        <button
          type="button"
          className="cursor-pointer rounded-md bg-surface-3! px-2! py-1! text-xs! focus-visible:outline-2"
          onClick={(event) => event.currentTarget.closest("[data-scroll-scene]")?.scrollTo(0, 0)}
        >
          ↑ {locale === "zh" ? "回到顶部" : "Back to top"}
        </button>
      </div>
    }
  >
    <ul className="divide-y divide-line px-4!">
      {trails.map(([zh, en, color, km], i) => (
        <li className="flex items-center gap-3 py-3" key={en}>
          <svg aria-hidden className="w-[min(18%,56px)] rounded-lg" viewBox="0 0 56 44">
            <rect width="56" height="44" fill={color} />
            <circle cx={i % 2 ? 16 : 39} cy="14" r="8" fill="#fff0b5" />
            <g transform={i % 2 ? "translate(56 0) scale(-1 1)" : undefined}>
              <path d="M0 30 21 9 56 44H0Z" fill="#fff" opacity=".65" />
              <path d={`M0 18 20 33 44 ${16 + i} 56 28V44H0Z`} fill="#162448" opacity=".8" />
            </g>
          </svg>
          <span className="grow text-sm font-medium">{locale === "zh" ? zh : en}</span>
          <span className="text-xs text-muted tabular-nums">{km}{locale === "zh" ? " 公里" : " km"}</span>
        </li>
      ))}
    </ul>
  </AutoHideNav>
);
