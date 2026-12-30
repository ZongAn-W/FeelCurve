import { componentPrompt } from "../shared/component-prompt";
import { scrollStorySpec, instructions } from "./spec";

export const buildScrollStoryPrompt = componentPrompt(scrollStorySpec, instructions);
