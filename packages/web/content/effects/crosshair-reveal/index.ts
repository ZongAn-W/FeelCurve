import { CrosshairRevealDemo } from "@/components/effects/CrosshairRevealDemo";
import type { EffectModule } from "../types";
import { buildCrosshairRevealPrompt } from "./prompt";
import { crosshairRevealSpec } from "./spec";

export const crosshairReveal: EffectModule = {
  spec: crosshairRevealSpec,
  buildPrompt: buildCrosshairRevealPrompt,
  Demo: CrosshairRevealDemo,
};
