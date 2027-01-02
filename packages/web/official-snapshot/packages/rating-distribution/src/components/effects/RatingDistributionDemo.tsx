"use client";

import { defaults } from "../../content/effects/rating-distribution/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RatingDistribution } from "./RatingDistribution";

export const RatingDistributionDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="rating-distribution"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <RatingDistribution
      zh={locale === "zh"}
      thickness={readNumber(params, "thickness", defaults.thickness)}
      duration={readNumber(params, "duration", defaults.duration)}
      emphasis={readNumber(params, "emphasis", defaults.emphasis)}
      lift={readNumber(params, "lift", defaults.lift)}
    />
  </div>
);
