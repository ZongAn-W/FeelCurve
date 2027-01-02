"use client";

import { defaults } from "../../content/effects/adaptive-dropdown/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { AdaptiveDropdown } from "./AdaptiveDropdown";

export const AdaptiveDropdownDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="adaptive-dropdown"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <AdaptiveDropdown
      zh={locale === "zh"}
      itemCount={readNumber(params, "itemCount", defaults.itemCount)}
        width={readNumber(params, "width", defaults.width)}
        duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
