import { SpringRopeDemo } from "@/components/effects/SpringRopeDemo";
import type { EffectModule } from "../types";
import { buildSpringRopePrompt } from "./prompt";
import { springRopeSpec } from "./spec";

export const springRope: EffectModule = {
  spec: springRopeSpec,
  buildPrompt: buildSpringRopePrompt,
  Demo: SpringRopeDemo,
};
