import { componentPrompt } from "../shared/component-prompt";
import { paperShredderSpec, instructions } from "./spec";

export const buildPaperShredderPrompt = componentPrompt(paperShredderSpec, instructions);
