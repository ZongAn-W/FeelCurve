import { componentPrompt } from "../shared/component-prompt";
import { springRopeSpec, instructions } from "./spec";

export const buildSpringRopePrompt = componentPrompt(springRopeSpec, instructions);
