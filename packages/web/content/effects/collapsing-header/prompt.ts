import { componentPrompt } from "../shared/component-prompt";
import { collapsingHeaderSpec, instructions } from "./spec";

export const buildCollapsingHeaderPrompt = componentPrompt(collapsingHeaderSpec, instructions);
