import { CharacterCounterDemo } from "@/components/effects/CharacterCounterDemo";
import type { EffectModule } from "../types";
import { buildCharacterCounterPrompt } from "./prompt";
import { characterCounterSpec } from "./spec";

export const characterCounter: EffectModule = {
  spec: characterCounterSpec,
  buildPrompt: buildCharacterCounterPrompt,
  Demo: CharacterCounterDemo,
};
