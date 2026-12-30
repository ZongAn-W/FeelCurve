import { componentPrompt } from "../shared/component-prompt";
import { scrollFocusSpec, instructions } from "./spec";

export const buildScrollFocusPrompt = componentPrompt(scrollFocusSpec, instructions);
