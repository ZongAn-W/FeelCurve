import { ScrollVelocitySkewDemo } from "@/components/effects/ScrollVelocitySkewDemo";
import type { EffectModule } from "../types";
import { buildScrollVelocitySkewPrompt } from "./prompt";
import { scrollVelocitySkewSpec } from "./spec";

export const scrollVelocitySkew: EffectModule = {
  spec: scrollVelocitySkewSpec,
  buildPrompt: buildScrollVelocitySkewPrompt,
  Demo: ScrollVelocitySkewDemo,
};
