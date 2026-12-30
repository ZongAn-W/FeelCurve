import { componentPrompt } from "../shared/component-prompt";
import { expandableBentoGridSpec, instructions } from "./spec";

export const buildExpandableBentoGridPrompt = componentPrompt(
  expandableBentoGridSpec,
  instructions,
);
