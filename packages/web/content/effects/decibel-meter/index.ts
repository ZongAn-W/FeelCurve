import { DecibelMeterDemo } from "@/components/effects/DecibelMeterDemo";
import type { EffectModule } from "../types";
import { buildDecibelMeterPrompt } from "./prompt";
import { decibelMeterSpec } from "./spec";

export const decibelMeter: EffectModule = {
  spec: decibelMeterSpec,
  buildPrompt: buildDecibelMeterPrompt,
  Demo: DecibelMeterDemo,
};
