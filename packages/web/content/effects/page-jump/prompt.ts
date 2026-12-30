import { componentPrompt } from "../shared/component-prompt";
import { pageJumpSpec, instructions } from "./spec";

export const buildPageJumpPrompt = componentPrompt(pageJumpSpec, instructions);
