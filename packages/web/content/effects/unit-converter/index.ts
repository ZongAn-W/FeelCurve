import { UnitConverterDemo } from "@/components/effects/UnitConverterDemo";
import type { EffectModule } from "../types";
import { buildUnitConverterPrompt } from "./prompt";
import { unitConverterSpec } from "./spec";

export const unitConverter: EffectModule = {
  spec: unitConverterSpec,
  buildPrompt: buildUnitConverterPrompt,
  Demo: UnitConverterDemo,
};
