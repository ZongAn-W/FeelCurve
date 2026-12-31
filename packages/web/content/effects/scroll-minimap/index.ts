import { ScrollMinimapDemo } from "@/components/effects/ScrollMinimapDemo";
import type { EffectModule } from "../types";
import { buildScrollMinimapPrompt } from "./prompt";
import { scrollMinimapSpec } from "./spec";

export const scrollMinimap: EffectModule = {
  spec: scrollMinimapSpec,
  buildPrompt: buildScrollMinimapPrompt,
  Demo: ScrollMinimapDemo,
};
