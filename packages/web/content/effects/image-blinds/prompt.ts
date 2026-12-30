import { componentPrompt } from "../shared/component-prompt";
import { imageBlindsSpec, instructions } from "./spec";

export const buildImageBlindsPrompt = componentPrompt(imageBlindsSpec, instructions);
