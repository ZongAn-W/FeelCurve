import { componentPrompt } from "../shared/component-prompt";
import { clickRippleSpec, instructions } from "./spec";

export const buildClickRipplePrompt = componentPrompt(clickRippleSpec, instructions);
