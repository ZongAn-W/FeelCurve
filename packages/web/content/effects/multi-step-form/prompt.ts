import { componentPrompt } from "../shared/component-prompt";
import { multiStepFormSpec, instructions } from "./spec";

export const buildMultiStepFormPrompt = componentPrompt(multiStepFormSpec, instructions);
