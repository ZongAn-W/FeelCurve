import { SkeletonToContentDemo } from "@/components/effects/SkeletonToContentDemo";
import type { EffectModule } from "../types";
import { buildSkeletonToContentPrompt } from "./prompt";
import { skeletonToContentSpec } from "./spec";

export const skeletonToContent: EffectModule = {
  spec: skeletonToContentSpec,
  buildPrompt: buildSkeletonToContentPrompt,
  Demo: SkeletonToContentDemo,
};
