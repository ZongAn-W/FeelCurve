import { componentPrompt } from "../shared/component-prompt";
import { extendCreateSpec, instructions } from "./spec";

export const buildExtendCreatePrompt = componentPrompt(extendCreateSpec, instructions);
