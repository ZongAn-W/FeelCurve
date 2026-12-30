import { componentPrompt } from "../shared/component-prompt";
import { fallingLettersSpec, instructions } from "./spec";

export const buildFallingLettersPrompt = componentPrompt(fallingLettersSpec, instructions);
