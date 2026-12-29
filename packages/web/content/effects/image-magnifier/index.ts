import { ImageMagnifierDemo } from "@/components/effects/ImageMagnifierDemo";
import type { EffectModule } from "../types";
import { buildImageMagnifierPrompt } from "./prompt";
import { imageMagnifierSpec } from "./spec";

export const imageMagnifier: EffectModule = {
  spec: imageMagnifierSpec,
  buildPrompt: buildImageMagnifierPrompt,
  Demo: ImageMagnifierDemo,
};
