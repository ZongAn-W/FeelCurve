import { HangingGalleryDemo } from "@/components/effects/HangingGalleryDemo";
import type { EffectModule } from "../types";
import { buildHangingGalleryPrompt } from "./prompt";
import { hangingGallerySpec } from "./spec";

export const hangingGallery: EffectModule = {
  spec: hangingGallerySpec,
  buildPrompt: buildHangingGalleryPrompt,
  Demo: HangingGalleryDemo,
};
