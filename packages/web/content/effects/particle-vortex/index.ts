import { ParticleVortexDemo } from "@/components/effects/ParticleVortexDemo";
import type { EffectModule } from "../types";
import { buildParticleVortexPrompt } from "./prompt";
import { particleVortexSpec } from "./spec";

export const particleVortex: EffectModule = {
  spec: particleVortexSpec,
  buildPrompt: buildParticleVortexPrompt,
  Demo: ParticleVortexDemo,
};
