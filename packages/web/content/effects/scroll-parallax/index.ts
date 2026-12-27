import { ScrollParallaxDemo } from "@/components/effects/ScrollParallaxDemo";
import type { EffectModule } from "../types";
import { buildScrollParallaxPrompt } from "./prompt";
import { scrollParallaxSpec } from "./spec";

export const scrollParallax: EffectModule = {
  spec: scrollParallaxSpec,
  buildPrompt: buildScrollParallaxPrompt,
  Demo: ScrollParallaxDemo,
};
