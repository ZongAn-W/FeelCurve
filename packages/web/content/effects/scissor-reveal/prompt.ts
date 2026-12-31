import { componentPrompt } from "../shared/component-prompt";
import { scissorRevealSpec, instructions } from "./spec";

export const buildScissorRevealPrompt = componentPrompt(scissorRevealSpec, instructions);
