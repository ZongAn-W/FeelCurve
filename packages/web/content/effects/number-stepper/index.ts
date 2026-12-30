import { NumberStepperDemo } from "@/components/effects/NumberStepperDemo";
import type { EffectModule } from "../types";
import { buildNumberStepperPrompt } from "./prompt";
import { numberStepperSpec } from "./spec";

export const numberStepper: EffectModule = {
  spec: numberStepperSpec,
  buildPrompt: buildNumberStepperPrompt,
  Demo: NumberStepperDemo,
};
