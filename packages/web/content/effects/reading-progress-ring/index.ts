import { ReadingProgressRingDemo } from "@/components/effects/ReadingProgressRingDemo";
import type { EffectModule } from "../types";
import { buildReadingProgressRingPrompt } from "./prompt";
import { readingProgressRingSpec } from "./spec";

export const readingProgressRing: EffectModule = {
  spec: readingProgressRingSpec,
  buildPrompt: buildReadingProgressRingPrompt,
  Demo: ReadingProgressRingDemo,
};
