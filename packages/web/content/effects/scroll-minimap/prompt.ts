import { componentPrompt } from "../shared/component-prompt";
import { scrollMinimapSpec, instructions } from "./spec";

export const buildScrollMinimapPrompt = componentPrompt(scrollMinimapSpec, instructions);
