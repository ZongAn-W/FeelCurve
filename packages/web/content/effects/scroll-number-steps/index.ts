import { ScrollNumberStepsDemo } from "@/components/effects/ScrollNumberStepsDemo";
import type { EffectModule } from "../types";
import { buildScrollNumberStepsPrompt } from "./prompt";
import { scrollNumberStepsSpec } from "./spec";

export const scrollNumberSteps: EffectModule = {
  spec: scrollNumberStepsSpec,
  buildPrompt: buildScrollNumberStepsPrompt,
  Demo: ScrollNumberStepsDemo,
};
