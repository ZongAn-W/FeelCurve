import { componentPrompt } from "../shared/component-prompt";
import { fracturedTypeSpec, instructions } from "./spec";

export const buildFracturedTypePrompt = componentPrompt(fracturedTypeSpec, instructions);
