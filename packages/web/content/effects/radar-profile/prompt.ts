import { componentPrompt } from "../shared/component-prompt";
import { radarProfileSpec, instructions } from "./spec";

export const buildRadarProfilePrompt = componentPrompt(radarProfileSpec, instructions);
