import { CapsuleDispenserDemo } from "@/components/effects/CapsuleDispenserDemo";
import type { EffectModule } from "../types";
import { buildCapsuleDispenserPrompt } from "./prompt";
import { capsuleDispenserSpec } from "./spec";

export const capsuleDispenser: EffectModule = {
  spec: capsuleDispenserSpec,
  buildPrompt: buildCapsuleDispenserPrompt,
  Demo: CapsuleDispenserDemo,
};
