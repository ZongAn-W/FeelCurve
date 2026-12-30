import { HorizontalScrollGalleryDemo } from "@/components/effects/HorizontalScrollGalleryDemo";
import type { EffectModule } from "../types";
import { buildHorizontalScrollGalleryPrompt } from "./prompt";
import { horizontalScrollGallerySpec } from "./spec";

export const horizontalScrollGallery: EffectModule = {
  spec: horizontalScrollGallerySpec,
  buildPrompt: buildHorizontalScrollGalleryPrompt,
  Demo: HorizontalScrollGalleryDemo,
};
