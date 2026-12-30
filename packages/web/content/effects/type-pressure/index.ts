import { TypePressureDemo } from "@/components/effects/TypePressureDemo";
import type { EffectModule } from "../types";
import { buildTypePressurePrompt } from "./prompt";
import { typePressureSpec } from "./spec";

export const typePressure: EffectModule = {
  spec: typePressureSpec,
  buildPrompt: buildTypePressurePrompt,
  Demo: TypePressureDemo,
};
