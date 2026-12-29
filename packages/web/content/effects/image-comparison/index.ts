import { ImageComparisonDemo } from "@/components/effects/ImageComparisonDemo";
import type { EffectModule } from "../types";
import { buildImageComparisonPrompt } from "./prompt";
import { imageComparisonSpec } from "./spec";

export const imageComparison: EffectModule = {
  spec: imageComparisonSpec,
  buildPrompt: buildImageComparisonPrompt,
  Demo: ImageComparisonDemo,
};
