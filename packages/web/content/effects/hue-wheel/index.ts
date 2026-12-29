import { HueWheelDemo } from "@/components/effects/HueWheelDemo";
import type { EffectModule } from "../types";
import { buildHueWheelPrompt } from "./prompt";
import { hueWheelSpec } from "./spec";

export const hueWheel: EffectModule = {
  spec: hueWheelSpec,
  buildPrompt: buildHueWheelPrompt,
  Demo: HueWheelDemo,
};
