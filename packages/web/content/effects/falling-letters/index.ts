import { FallingLettersDemo } from "@/components/effects/FallingLettersDemo";
import type { EffectModule } from "../types";
import { buildFallingLettersPrompt } from "./prompt";
import { fallingLettersSpec } from "./spec";

export const fallingLetters: EffectModule = {
  spec: fallingLettersSpec,
  buildPrompt: buildFallingLettersPrompt,
  Demo: FallingLettersDemo,
};
