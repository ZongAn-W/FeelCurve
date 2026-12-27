import { MagneticKnobDemo } from "@/components/effects/MagneticKnobDemo";
import type { EffectModule } from "../types";
import { buildMagneticKnobPrompt } from "./prompt";
import { magneticKnobSpec } from "./spec";

export const magneticKnob: EffectModule = {
  spec: magneticKnobSpec,
  buildPrompt: buildMagneticKnobPrompt,
  Demo: MagneticKnobDemo,
};
