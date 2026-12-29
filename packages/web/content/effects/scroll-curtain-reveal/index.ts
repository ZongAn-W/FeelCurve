import { ScrollCurtainRevealDemo } from "@/components/effects/ScrollCurtainRevealDemo";
import type { EffectModule } from "../types";
import { buildScrollCurtainRevealPrompt } from "./prompt";
import { scrollCurtainRevealSpec } from "./spec";

export const scrollCurtainReveal: EffectModule = {
  spec: scrollCurtainRevealSpec,
  buildPrompt: buildScrollCurtainRevealPrompt,
  Demo: ScrollCurtainRevealDemo,
};
