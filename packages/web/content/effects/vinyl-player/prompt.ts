import { componentPrompt } from "../shared/component-prompt";
import { vinylPlayerSpec, instructions } from "./spec";

export const buildVinylPlayerPrompt = componentPrompt(vinylPlayerSpec, instructions);
