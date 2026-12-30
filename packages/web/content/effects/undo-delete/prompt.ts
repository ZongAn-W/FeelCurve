import { componentPrompt } from "../shared/component-prompt";
import { undoDeleteSpec, instructions } from "./spec";

export const buildUndoDeletePrompt = componentPrompt(undoDeleteSpec, instructions);
