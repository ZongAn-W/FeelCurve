import { GradientTextSweepDemo } from "@/components/effects/GradientTextSweepDemo";
import type { EffectModule } from "../types";
import { buildGradientTextSweepPrompt } from "./prompt";
import { gradientTextSweepSpec } from "./spec";

export const gradientTextSweep: EffectModule = {
  spec: gradientTextSweepSpec,
  buildPrompt: buildGradientTextSweepPrompt,
  Demo: GradientTextSweepDemo,
};
