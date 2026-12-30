import { componentPrompt } from "../shared/component-prompt";
import { ratingDistributionSpec, instructions } from "./spec";

export const buildRatingDistributionPrompt = componentPrompt(ratingDistributionSpec, instructions);
