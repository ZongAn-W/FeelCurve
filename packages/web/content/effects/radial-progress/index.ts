import { RadialProgressDemo } from "@/components/effects/RadialProgressDemo";
import type { EffectModule } from "../types";
import { buildRadialProgressPrompt } from "./prompt";
import { radialProgressSpec } from "./spec";

export const radialProgress: EffectModule = {
  spec: radialProgressSpec,
  buildPrompt: buildRadialProgressPrompt,
  Demo: RadialProgressDemo,
};
