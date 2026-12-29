import { SegmentedSliderDemo } from "@/components/effects/SegmentedSliderDemo";
import type { EffectModule } from "../types";
import { buildSegmentedSliderPrompt } from "./prompt";
import { segmentedSliderSpec } from "./spec";

export const segmentedSlider: EffectModule = {
  spec: segmentedSliderSpec,
  buildPrompt: buildSegmentedSliderPrompt,
  Demo: SegmentedSliderDemo,
};
