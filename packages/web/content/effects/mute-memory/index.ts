import { MuteMemoryDemo } from "@/components/effects/MuteMemoryDemo";
import type { EffectModule } from "../types";
import { buildMuteMemoryPrompt } from "./prompt";
import { muteMemorySpec } from "./spec";

export const muteMemory: EffectModule = {
  spec: muteMemorySpec,
  buildPrompt: buildMuteMemoryPrompt,
  Demo: MuteMemoryDemo,
};
