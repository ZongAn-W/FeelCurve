"use client";

import { defaults } from "../../content/effects/spring-tooltip/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SpringTooltip } from "./SpringTooltip";

export const SpringTooltipDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="spring-tooltip"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <SpringTooltip
      zh={locale === "zh"}
      offset={readNumber(params, "offset", defaults.offset)}
        springMs={readNumber(params, "springMs", defaults.springMs)}
        arrow={readNumber(params, "arrow", defaults.arrow)}
    />
  </div>
);
