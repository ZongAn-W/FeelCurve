import { PageSlideDemo } from "@/components/effects/PageSlideDemo";
import type { EffectModule } from "../types";
import { buildPageSlidePrompt } from "./prompt";
import { pageSlideSpec } from "./spec";

export const pageSlide: EffectModule = {
  spec: pageSlideSpec,
  buildPrompt: buildPageSlidePrompt,
  Demo: PageSlideDemo,
};
