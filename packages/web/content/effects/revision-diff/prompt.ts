import { componentPrompt } from "../shared/component-prompt";
import { revisionDiffSpec, instructions } from "./spec";

export const buildRevisionDiffPrompt = componentPrompt(revisionDiffSpec, instructions);
