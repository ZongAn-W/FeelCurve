import { componentPrompt } from "../shared/component-prompt";
import { hourglassFlipSpec, instructions } from "./spec";

export const buildHourglassFlipPrompt = componentPrompt(hourglassFlipSpec, instructions);
