import { MoodSliderDemo } from "@/components/effects/MoodSliderDemo";
import type { EffectModule } from "../types";
import { buildMoodSliderPrompt } from "./prompt";
import { moodSliderSpec } from "./spec";

export const moodSlider: EffectModule = {
  spec: moodSliderSpec,
  buildPrompt: buildMoodSliderPrompt,
  Demo: MoodSliderDemo,
};
