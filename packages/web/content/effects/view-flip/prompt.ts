import { componentPrompt } from "../shared/component-prompt";
import { viewFlipSpec, instructions } from "./spec";

export const buildViewFlipPrompt = componentPrompt(viewFlipSpec, instructions);
