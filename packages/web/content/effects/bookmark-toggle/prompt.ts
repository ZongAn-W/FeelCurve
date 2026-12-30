import { componentPrompt } from "../shared/component-prompt";
import { bookmarkToggleSpec, instructions } from "./spec";

export const buildBookmarkTogglePrompt = componentPrompt(bookmarkToggleSpec, instructions);
