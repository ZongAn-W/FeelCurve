import { componentPrompt } from "../shared/component-prompt";
import { sharedElementTransitionSpec, instructions } from "./spec";

export const buildSharedElementTransitionPrompt = componentPrompt(
  sharedElementTransitionSpec,
  instructions,
);
