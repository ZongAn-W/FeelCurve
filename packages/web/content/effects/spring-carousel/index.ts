import { SpringCarouselDemo } from "@/components/effects/SpringCarouselDemo";
import type { EffectModule } from "../types";
import { buildSpringCarouselPrompt } from "./prompt";
import { springCarouselSpec } from "./spec";

export const springCarousel: EffectModule = {
  spec: springCarouselSpec,
  buildPrompt: buildSpringCarouselPrompt,
  Demo: SpringCarouselDemo,
};
