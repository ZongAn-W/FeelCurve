import { componentPrompt } from "../shared/component-prompt";
import { noiseDissolveSpec, instructions } from "./spec";

export const buildNoiseDissolvePrompt = componentPrompt(noiseDissolveSpec, instructions);
