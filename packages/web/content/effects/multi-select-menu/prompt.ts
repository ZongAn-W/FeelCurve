import { componentPrompt } from "../shared/component-prompt";
import { multiSelectMenuSpec, instructions } from "./spec";

export const buildMultiSelectMenuPrompt = componentPrompt(multiSelectMenuSpec, instructions);
