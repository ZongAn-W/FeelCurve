"use client";
import { defaults } from "../../content/effects/star-rating/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { StarRating } from "./StarRating";
export const StarRatingDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="star-rating"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 334 }}
  >
    <StarRating
      zh={locale === "zh"}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
