"use client";

import { defaults } from "../../content/effects/highlight-search/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { HighlightSearch } from "./HighlightSearch";

export const HighlightSearchDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="highlight-search"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <HighlightSearch
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
