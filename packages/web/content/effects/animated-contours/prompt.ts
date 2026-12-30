import { componentPrompt } from "../shared/component-prompt";
import { animatedContoursSpec, instructions } from "./spec";

export const buildAnimatedContoursPrompt = componentPrompt(animatedContoursSpec, instructions);
