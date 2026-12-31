import { MultiStepFormDemo } from "@/components/effects/MultiStepFormDemo";
import type { EffectModule } from "../types";
import { buildMultiStepFormPrompt } from "./prompt";
import { multiStepFormSpec } from "./spec";

export const multiStepForm: EffectModule = {
  spec: multiStepFormSpec,
  buildPrompt: buildMultiStepFormPrompt,
  Demo: MultiStepFormDemo,
};
