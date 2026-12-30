import { componentPrompt } from "../shared/component-prompt";
import { horizontalScrollGallerySpec, instructions } from "./spec";

export const buildHorizontalScrollGalleryPrompt = componentPrompt(
  horizontalScrollGallerySpec,
  instructions,
);
