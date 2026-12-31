import { componentPrompt } from "../shared/component-prompt";
import { hangingGallerySpec, instructions } from "./spec";

export const buildHangingGalleryPrompt = componentPrompt(hangingGallerySpec, instructions);
