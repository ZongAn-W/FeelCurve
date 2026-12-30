import { componentPrompt } from "../shared/component-prompt";
import { scrollPathDrawingSpec, instructions } from "./spec";

export const buildScrollPathDrawingPrompt = componentPrompt(scrollPathDrawingSpec, instructions);
