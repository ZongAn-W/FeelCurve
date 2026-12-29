import { RingTimerDemo } from "@/components/effects/RingTimerDemo";
import type { EffectModule } from "../types";
import { buildRingTimerPrompt } from "./prompt";
import { ringTimerSpec } from "./spec";

export const ringTimer: EffectModule = {
  spec: ringTimerSpec,
  buildPrompt: buildRingTimerPrompt,
  Demo: RingTimerDemo,
};
