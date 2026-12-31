import { componentPrompt } from "../shared/component-prompt";
import { compositionGridSpec, instructions } from "./spec";

export const buildCompositionGridPrompt = componentPrompt(compositionGridSpec, instructions);
