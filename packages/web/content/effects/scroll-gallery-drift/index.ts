import { ScrollGalleryDriftDemo } from "@/components/effects/ScrollGalleryDriftDemo";
import type { EffectModule } from "../types";
import { buildScrollGalleryDriftPrompt } from "./prompt";
import { scrollGalleryDriftSpec } from "./spec";

export const scrollGalleryDrift: EffectModule = {
  spec: scrollGalleryDriftSpec,
  buildPrompt: buildScrollGalleryDriftPrompt,
  Demo: ScrollGalleryDriftDemo,
};
