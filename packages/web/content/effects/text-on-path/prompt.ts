import { componentPrompt } from "../shared/component-prompt";
import { textOnPathSpec, instructions } from "./spec";

export const buildTextOnPathPrompt = componentPrompt(textOnPathSpec, instructions);
