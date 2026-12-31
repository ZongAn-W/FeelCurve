import { NoiseDissolveDemo } from "@/components/effects/NoiseDissolveDemo";
import type { EffectModule } from "../types";
import { buildNoiseDissolvePrompt } from "./prompt";
import { noiseDissolveSpec } from "./spec";

export const noiseDissolve: EffectModule = {
  spec: noiseDissolveSpec,
  buildPrompt: buildNoiseDissolvePrompt,
  Demo: NoiseDissolveDemo,
};
