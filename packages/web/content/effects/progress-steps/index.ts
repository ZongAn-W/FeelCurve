import { ProgressStepsDemo } from "@/components/effects/ProgressStepsDemo";
import type { EffectModule } from "../types";
import { buildProgressStepsPrompt } from "./prompt";
import { progressStepsSpec } from "./spec";

export const progressSteps: EffectModule = {
  spec: progressStepsSpec,
  buildPrompt: buildProgressStepsPrompt,
  Demo: ProgressStepsDemo,
};
