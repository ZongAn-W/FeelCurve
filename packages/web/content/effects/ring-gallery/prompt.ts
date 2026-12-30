import { componentPrompt } from "../shared/component-prompt";
import { ringGallerySpec, instructions } from "./spec";

export const buildRingGalleryPrompt = componentPrompt(ringGallerySpec, instructions);
