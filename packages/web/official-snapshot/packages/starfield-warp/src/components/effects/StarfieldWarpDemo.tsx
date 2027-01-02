"use client";
import { defaults } from "../../content/effects/starfield-warp/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { StarfieldWarp } from "./StarfieldWarp";
export const StarfieldWarpDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="starfield-warp"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <StarfieldWarp
      zh={locale === "zh"}
      count={readNumber(params, "count", defaults.count)}
      period={readNumber(params, "period", defaults.period)}
    />
  </div>
);
