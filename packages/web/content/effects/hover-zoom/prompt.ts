import { componentPrompt } from "../shared/component-prompt";
import { hoverZoomSpec, instructions } from "./spec";

export const buildHoverZoomPrompt = componentPrompt(hoverZoomSpec, instructions);
