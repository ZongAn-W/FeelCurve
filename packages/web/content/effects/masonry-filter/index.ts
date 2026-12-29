import { MasonryFilterDemo } from "@/components/effects/MasonryFilterDemo";
import type { EffectModule } from "../types";
import { buildMasonryFilterPrompt } from "./prompt";
import { masonryFilterSpec } from "./spec";

export const masonryFilter: EffectModule = {
  spec: masonryFilterSpec,
  buildPrompt: buildMasonryFilterPrompt,
  Demo: MasonryFilterDemo,
};
