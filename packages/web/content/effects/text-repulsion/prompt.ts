import { componentPrompt } from "../shared/component-prompt";
import { textRepulsionSpec, instructions } from "./spec";

export const buildTextRepulsionPrompt = componentPrompt(textRepulsionSpec, instructions);
