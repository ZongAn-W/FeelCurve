import { DiscCarouselDemo } from "@/components/effects/DiscCarouselDemo";
import type { EffectModule } from "../types";
import { buildDiscCarouselPrompt } from "./prompt";
import { discCarouselSpec } from "./spec";

export const discCarousel: EffectModule = {
  spec: discCarouselSpec,
  buildPrompt: buildDiscCarouselPrompt,
  Demo: DiscCarouselDemo,
};
