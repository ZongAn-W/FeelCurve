import { ScrollSquiggleProgressDemo } from "@/components/effects/ScrollSquiggleProgressDemo";
import type { EffectModule } from "../types";
import { buildScrollSquiggleProgressPrompt } from "./prompt";
import { scrollSquiggleProgressSpec } from "./spec";

export const scrollSquiggleProgress: EffectModule = {
  spec: scrollSquiggleProgressSpec,
  buildPrompt: buildScrollSquiggleProgressPrompt,
  Demo: ScrollSquiggleProgressDemo,
};
