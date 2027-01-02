"use client";
import { defaults } from "../../content/effects/raised-tab-bar/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RaisedTabBar } from "./RaisedTabBar";
export const RaisedTabBarDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="raised-tab-bar"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <RaisedTabBar
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
