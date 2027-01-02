"use client";

import { defaults } from "../../content/effects/masonry-filter/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MasonryFilter } from "./MasonryFilter";

export const MasonryFilterDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="masonry-filter"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <MasonryFilter
      zh={locale === "zh"}
      items={readNumber(params, "items", defaults.items)}
        duration={readNumber(params, "duration", defaults.duration)}
        gap={readNumber(params, "gap", defaults.gap)}
    />
  </div>
);
