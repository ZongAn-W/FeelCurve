import { RatingDistributionDemo } from "@/components/effects/RatingDistributionDemo";
import type { EffectModule } from "../types";
import { buildRatingDistributionPrompt } from "./prompt";
import { ratingDistributionSpec } from "./spec";

export const ratingDistribution: EffectModule = {
  spec: ratingDistributionSpec,
  buildPrompt: buildRatingDistributionPrompt,
  Demo: RatingDistributionDemo,
};
