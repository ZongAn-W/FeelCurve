import { componentPrompt } from "../shared/component-prompt";
import { apertureControlSpec, instructions } from "./spec";

export const buildApertureControlPrompt = componentPrompt(apertureControlSpec, instructions);
