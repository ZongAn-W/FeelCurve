import { ScrollStoryDemo } from "@/components/effects/ScrollStoryDemo";
import type { EffectModule } from "../types";
import { buildScrollStoryPrompt } from "./prompt";
import { scrollStorySpec } from "./spec";

export const scrollStory: EffectModule = {
  spec: scrollStorySpec,
  buildPrompt: buildScrollStoryPrompt,
  Demo: ScrollStoryDemo,
};
