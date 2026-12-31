import { componentPrompt } from "../shared/component-prompt";
import { scrollRefractionSpec, instructions } from "./spec";

export const buildScrollRefractionPrompt = componentPrompt(scrollRefractionSpec, instructions);
