import { ConfettiBurstDemo } from "@/components/effects/ConfettiBurstDemo";
import type { EffectModule } from "../types";
import { buildConfettiBurstPrompt } from "./prompt";
import { confettiBurstSpec } from "./spec";

export const confettiBurst: EffectModule = {
  spec: confettiBurstSpec,
  buildPrompt: buildConfettiBurstPrompt,
  Demo: ConfettiBurstDemo,
};
