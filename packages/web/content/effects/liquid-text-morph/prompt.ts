import { componentPrompt } from "../shared/component-prompt";
import { liquidTextMorphSpec, instructions } from "./spec";

export const buildLiquidTextMorphPrompt = componentPrompt(liquidTextMorphSpec, instructions);
