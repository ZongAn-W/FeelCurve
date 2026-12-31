import { componentPrompt } from "../shared/component-prompt";
import { splitResizerSpec, instructions } from "./spec";

export const buildSplitResizerPrompt = componentPrompt(splitResizerSpec, instructions);
