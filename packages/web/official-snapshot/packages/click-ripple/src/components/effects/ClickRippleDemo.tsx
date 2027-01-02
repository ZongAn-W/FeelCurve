"use client";
import { defaults } from "../../content/effects/click-ripple/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ClickRipple } from "./ClickRipple";
export const ClickRippleDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="click-ripple"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ClickRipple
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
