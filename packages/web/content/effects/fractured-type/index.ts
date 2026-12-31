import { FracturedTypeDemo } from "@/components/effects/FracturedTypeDemo";
import type { EffectModule } from "../types";
import { buildFracturedTypePrompt } from "./prompt";
import { fracturedTypeSpec } from "./spec";

export const fracturedType: EffectModule = {
  spec: fracturedTypeSpec,
  buildPrompt: buildFracturedTypePrompt,
  Demo: FracturedTypeDemo,
};
