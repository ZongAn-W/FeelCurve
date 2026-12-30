import { componentPrompt } from "../shared/component-prompt";
import { starRatingSpec, instructions } from "./spec";

export const buildStarRatingPrompt = componentPrompt(starRatingSpec, instructions);
