import { componentPrompt } from "../shared/component-prompt";
import { explodedCardSpec, instructions } from "./spec";

export const buildExplodedCardPrompt = componentPrompt(explodedCardSpec, instructions);
