import { componentPrompt } from "../shared/component-prompt";
import { crosshairRevealSpec, instructions } from "./spec";

export const buildCrosshairRevealPrompt = componentPrompt(crosshairRevealSpec, instructions);
