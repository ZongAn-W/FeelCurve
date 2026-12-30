import { componentPrompt } from "../shared/component-prompt";
import { jellyBlockSpec, instructions } from "./spec";

export const buildJellyBlockPrompt = componentPrompt(jellyBlockSpec, instructions);
