import { componentPrompt } from "../shared/component-prompt";
import { galleryLightboxSpec, instructions } from "./spec";

export const buildGalleryLightboxPrompt = componentPrompt(galleryLightboxSpec, instructions);
