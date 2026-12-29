import { RotatingWordSlotDemo } from "@/components/effects/RotatingWordSlotDemo";
import type { EffectModule } from "../types";
import { buildRotatingWordSlotPrompt } from "./prompt";
import { rotatingWordSlotSpec } from "./spec";

export const rotatingWordSlot: EffectModule = {
  spec: rotatingWordSlotSpec,
  buildPrompt: buildRotatingWordSlotPrompt,
  Demo: RotatingWordSlotDemo,
};
