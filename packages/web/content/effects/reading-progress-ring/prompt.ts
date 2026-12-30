import { componentPrompt } from "../shared/component-prompt";
import { readingProgressRingSpec, instructions } from "./spec";

export const buildReadingProgressRingPrompt = componentPrompt(
  readingProgressRingSpec,
  instructions,
);
