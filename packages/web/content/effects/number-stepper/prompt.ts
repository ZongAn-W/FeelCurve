import { componentPrompt } from "../shared/component-prompt";
import { numberStepperSpec, instructions } from "./spec";

export const buildNumberStepperPrompt = componentPrompt(numberStepperSpec, instructions);
