import { componentPrompt } from "../shared/component-prompt";
import { highlightSearchSpec, instructions } from "./spec";

export const buildHighlightSearchPrompt = componentPrompt(highlightSearchSpec, instructions);
