import { componentPrompt } from "../shared/component-prompt";
import { sunriseClockSpec, instructions } from "./spec";

export const buildSunriseClockPrompt = componentPrompt(sunriseClockSpec, instructions);
