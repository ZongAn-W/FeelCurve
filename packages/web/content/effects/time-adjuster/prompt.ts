import { componentPrompt } from "../shared/component-prompt";
import { timeAdjusterSpec, instructions } from "./spec";

export const buildTimeAdjusterPrompt = componentPrompt(timeAdjusterSpec, instructions);
