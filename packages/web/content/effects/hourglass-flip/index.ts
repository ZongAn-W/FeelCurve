import { HourglassFlipDemo } from "@/components/effects/HourglassFlipDemo";
import type { EffectModule } from "../types";
import { buildHourglassFlipPrompt } from "./prompt";
import { hourglassFlipSpec } from "./spec";

export const hourglassFlip: EffectModule = {
  spec: hourglassFlipSpec,
  buildPrompt: buildHourglassFlipPrompt,
  Demo: HourglassFlipDemo,
};
