import { componentPrompt } from "../shared/component-prompt";
import { skeletonToContentSpec, instructions } from "./spec";

export const buildSkeletonToContentPrompt = componentPrompt(skeletonToContentSpec, instructions);
