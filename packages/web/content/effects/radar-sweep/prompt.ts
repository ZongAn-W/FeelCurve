import { componentPrompt } from "../shared/component-prompt";
import { radarSweepSpec, instructions } from "./spec";

export const buildRadarSweepPrompt = componentPrompt(radarSweepSpec, instructions);
