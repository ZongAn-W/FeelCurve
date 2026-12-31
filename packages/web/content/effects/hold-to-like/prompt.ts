import { componentPrompt } from "../shared/component-prompt";
import { holdToLikeSpec, instructions } from "./spec";

export const buildHoldToLikePrompt = componentPrompt(holdToLikeSpec, instructions);
