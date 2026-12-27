import { RangeSliderDemo } from "@/components/effects/RangeSliderDemo";
import type { EffectModule } from "../types";
import { buildRangeSliderPrompt } from "./prompt";
import { rangeSliderSpec } from "./spec";

export const rangeSlider: EffectModule = {
  spec: rangeSliderSpec,
  buildPrompt: buildRangeSliderPrompt,
  Demo: RangeSliderDemo,
};
