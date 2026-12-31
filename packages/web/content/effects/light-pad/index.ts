import { LightPadDemo } from "@/components/effects/LightPadDemo";
import type { EffectModule } from "../types";
import { buildLightPadPrompt } from "./prompt";
import { lightPadSpec } from "./spec";

export const lightPad: EffectModule = {
  spec: lightPadSpec,
  buildPrompt: buildLightPadPrompt,
  Demo: LightPadDemo,
};
