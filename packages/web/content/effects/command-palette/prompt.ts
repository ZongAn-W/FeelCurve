import { componentPrompt } from "../shared/component-prompt";
import { commandPaletteSpec, instructions } from "./spec";

export const buildCommandPalettePrompt = componentPrompt(commandPaletteSpec, instructions);
