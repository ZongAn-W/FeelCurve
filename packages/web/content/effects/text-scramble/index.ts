import { TextScrambleDemo } from "@/components/effects/TextScrambleDemo";
import type { EffectModule } from "../types";
import { buildTextScramblePrompt } from "./prompt";
import { textScrambleSpec } from "./spec";

export const textScramble: EffectModule = {
  spec: textScrambleSpec,
  buildPrompt: buildTextScramblePrompt,
  Demo: TextScrambleDemo,
};
