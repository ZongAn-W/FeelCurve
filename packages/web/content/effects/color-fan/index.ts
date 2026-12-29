import { ColorFanDemo } from "@/components/effects/ColorFanDemo";
import type { EffectModule } from "../types";
import { buildColorFanPrompt } from "./prompt";
import { colorFanSpec } from "./spec";

export const colorFan: EffectModule = {
  spec: colorFanSpec,
  buildPrompt: buildColorFanPrompt,
  Demo: ColorFanDemo,
};
