import { componentPrompt } from "../shared/component-prompt";
import { unitConverterSpec, instructions } from "./spec";

export const buildUnitConverterPrompt = componentPrompt(unitConverterSpec, instructions);
