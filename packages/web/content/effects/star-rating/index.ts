import { StarRatingDemo } from "@/components/effects/StarRatingDemo";
import type { EffectModule } from "../types";
import { buildStarRatingPrompt } from "./prompt";
import { starRatingSpec } from "./spec";

export const starRating: EffectModule = {
  spec: starRatingSpec,
  buildPrompt: buildStarRatingPrompt,
  Demo: StarRatingDemo,
};
