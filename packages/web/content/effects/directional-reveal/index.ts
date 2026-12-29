import { DirectionalRevealDemo } from "@/components/effects/DirectionalRevealDemo";
import type { EffectModule } from "../types";
import { buildDirectionalRevealPrompt } from "./prompt";
import { directionalRevealSpec } from "./spec";

export const directionalReveal: EffectModule = {
  spec: directionalRevealSpec,
  buildPrompt: buildDirectionalRevealPrompt,
  Demo: DirectionalRevealDemo,
};
