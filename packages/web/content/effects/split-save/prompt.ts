import { componentPrompt } from "../shared/component-prompt";
import { splitSaveSpec, instructions } from "./spec";

export const buildSplitSavePrompt = componentPrompt(splitSaveSpec, instructions);
