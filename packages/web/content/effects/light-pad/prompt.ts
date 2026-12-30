import { componentPrompt } from "../shared/component-prompt";
import { lightPadSpec, instructions } from "./spec";

export const buildLightPadPrompt = componentPrompt(lightPadSpec, instructions);
