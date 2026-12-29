import { RadialMenuDemo } from "@/components/effects/RadialMenuDemo";
import type { EffectModule } from "../types";
import { buildRadialMenuPrompt } from "./prompt";
import { radialMenuSpec } from "./spec";

export const radialMenu: EffectModule = {
  spec: radialMenuSpec,
  buildPrompt: buildRadialMenuPrompt,
  Demo: RadialMenuDemo,
};
