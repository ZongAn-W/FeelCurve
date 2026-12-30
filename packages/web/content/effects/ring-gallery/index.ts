import { RingGalleryDemo } from "@/components/effects/RingGalleryDemo";
import type { EffectModule } from "../types";
import { buildRingGalleryPrompt } from "./prompt";
import { ringGallerySpec } from "./spec";

export const ringGallery: EffectModule = {
  spec: ringGallerySpec,
  buildPrompt: buildRingGalleryPrompt,
  Demo: RingGalleryDemo,
};
