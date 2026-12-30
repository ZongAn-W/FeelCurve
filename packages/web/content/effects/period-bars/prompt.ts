import { componentPrompt } from "../shared/component-prompt";
import { periodBarsSpec, instructions } from "./spec";

export const buildPeriodBarsPrompt = componentPrompt(periodBarsSpec, instructions);
