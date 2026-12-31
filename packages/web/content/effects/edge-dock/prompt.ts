import { componentPrompt } from "../shared/component-prompt";
import { edgeDockSpec, instructions } from "./spec";

export const buildEdgeDockPrompt = componentPrompt(edgeDockSpec, instructions);
