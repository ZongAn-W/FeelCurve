import { componentPrompt } from "../shared/component-prompt";
import { textWaveSpec, instructions } from "./spec";

export const buildTextWavePrompt = componentPrompt(textWaveSpec, instructions);
