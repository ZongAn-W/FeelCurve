import { RgbMixerDemo } from "@/components/effects/RgbMixerDemo";
import type { EffectModule } from "../types";
import { buildRgbMixerPrompt } from "./prompt";
import { rgbMixerSpec } from "./spec";

export const rgbMixer: EffectModule = {
  spec: rgbMixerSpec,
  buildPrompt: buildRgbMixerPrompt,
  Demo: RgbMixerDemo,
};
