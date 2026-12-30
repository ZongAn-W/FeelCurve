import { componentPrompt } from "../shared/component-prompt";
import { starfieldWarpSpec, instructions } from "./spec";

export const buildStarfieldWarpPrompt = componentPrompt(starfieldWarpSpec, instructions);
