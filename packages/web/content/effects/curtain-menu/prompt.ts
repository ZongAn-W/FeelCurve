import { componentPrompt } from "../shared/component-prompt";
import { curtainMenuSpec, instructions } from "./spec";

export const buildCurtainMenuPrompt = componentPrompt(curtainMenuSpec, instructions);
