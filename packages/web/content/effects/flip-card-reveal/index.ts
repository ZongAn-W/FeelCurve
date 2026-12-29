import { FlipCardRevealDemo } from "@/components/effects/FlipCardRevealDemo";
import type { EffectModule } from "../types";
import { buildFlipCardRevealPrompt } from "./prompt";
import { flipCardRevealSpec } from "./spec";

export const flipCardReveal: EffectModule = {
  spec: flipCardRevealSpec,
  buildPrompt: buildFlipCardRevealPrompt,
  Demo: FlipCardRevealDemo,
};
