import { componentPrompt } from "../shared/component-prompt";
import { emptyLibrarySpec, instructions } from "./spec";

export const buildEmptyLibraryPrompt = componentPrompt(emptyLibrarySpec, instructions);
