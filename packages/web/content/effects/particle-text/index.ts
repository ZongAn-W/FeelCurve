import { ParticleTextDemo } from "@/components/effects/ParticleTextDemo";
import type { EffectModule } from "../types";
import { buildParticleTextPrompt } from "./prompt";
import { particleTextSpec } from "./spec";

export const particleText: EffectModule = {
  spec: particleTextSpec,
  buildPrompt: buildParticleTextPrompt,
  Demo: ParticleTextDemo,
};
