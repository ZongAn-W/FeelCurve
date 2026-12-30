import { componentPrompt } from "../shared/component-prompt";
import { hangingBadgeSpec, instructions } from "./spec";

export const buildHangingBadgePrompt = componentPrompt(hangingBadgeSpec, instructions);
