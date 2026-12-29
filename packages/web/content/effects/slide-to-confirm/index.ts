import { SlideToConfirmDemo } from "@/components/effects/SlideToConfirmDemo";
import type { EffectModule } from "../types";
import { buildSlideToConfirmPrompt } from "./prompt";
import { slideToConfirmSpec } from "./spec";

export const slideToConfirm: EffectModule = {
  spec: slideToConfirmSpec,
  buildPrompt: buildSlideToConfirmPrompt,
  Demo: SlideToConfirmDemo,
};
