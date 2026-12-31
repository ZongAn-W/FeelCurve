import { PeriodBarsDemo } from "@/components/effects/PeriodBarsDemo";
import type { EffectModule } from "../types";
import { buildPeriodBarsPrompt } from "./prompt";
import { periodBarsSpec } from "./spec";

export const periodBars: EffectModule = {
  spec: periodBarsSpec,
  buildPrompt: buildPeriodBarsPrompt,
  Demo: PeriodBarsDemo,
};
