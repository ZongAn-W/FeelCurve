import { ParticleNetworkDemo } from "@/components/effects/ParticleNetworkDemo";
import type { EffectModule } from "../types";
import { buildParticleNetworkPrompt } from "./prompt";
import { particleNetworkSpec } from "./spec";

export const particleNetwork: EffectModule = {
  spec: particleNetworkSpec,
  buildPrompt: buildParticleNetworkPrompt,
  Demo: ParticleNetworkDemo,
};
