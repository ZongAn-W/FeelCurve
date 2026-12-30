import { componentPrompt } from "../shared/component-prompt";
import { particleVortexSpec, instructions } from "./spec";

export const buildParticleVortexPrompt = componentPrompt(particleVortexSpec, instructions);
