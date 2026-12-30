import { componentPrompt } from "../shared/component-prompt";
import { imageTrailSpec, instructions } from "./spec";

export const buildImageTrailPrompt = componentPrompt(imageTrailSpec, instructions);
