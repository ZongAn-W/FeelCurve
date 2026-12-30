import { ImageTrailDemo } from "@/components/effects/ImageTrailDemo";
import type { EffectModule } from "../types";
import { buildImageTrailPrompt } from "./prompt";
import { imageTrailSpec } from "./spec";

export const imageTrail: EffectModule = {
  spec: imageTrailSpec,
  buildPrompt: buildImageTrailPrompt,
  Demo: ImageTrailDemo,
};
