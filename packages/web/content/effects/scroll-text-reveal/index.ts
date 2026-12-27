import { ScrollTextRevealDemo } from "@/components/effects/ScrollTextRevealDemo";
import type { EffectModule } from "../types";
import { buildScrollTextRevealPrompt } from "./prompt";
import { scrollTextRevealSpec } from "./spec";

export const scrollTextReveal: EffectModule = {
  spec: scrollTextRevealSpec,
  buildPrompt: buildScrollTextRevealPrompt,
  Demo: ScrollTextRevealDemo,
};
