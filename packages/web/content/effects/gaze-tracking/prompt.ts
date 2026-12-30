import { componentPrompt } from "../shared/component-prompt";
import { gazeTrackingSpec, instructions } from "./spec";

export const buildGazeTrackingPrompt = componentPrompt(gazeTrackingSpec, instructions);
