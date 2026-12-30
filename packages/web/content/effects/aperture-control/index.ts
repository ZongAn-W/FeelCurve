import { ApertureControlDemo } from "@/components/effects/ApertureControlDemo";
import type { EffectModule } from "../types";
import { buildApertureControlPrompt } from "./prompt";
import { apertureControlSpec } from "./spec";

export const apertureControl: EffectModule = {
  spec: apertureControlSpec,
  buildPrompt: buildApertureControlPrompt,
  Demo: ApertureControlDemo,
};
