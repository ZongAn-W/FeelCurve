import { componentPrompt } from "../shared/component-prompt";
import { waveformSeekSpec, instructions } from "./spec";

export const buildWaveformSeekPrompt = componentPrompt(waveformSeekSpec, instructions);
