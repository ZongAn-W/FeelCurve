import { MeshGradientDemo } from "@/components/effects/MeshGradientDemo";
import type { EffectModule } from "../types";
import { buildMeshGradientPrompt } from "./prompt";
import { meshGradientSpec } from "./spec";

export const meshGradient: EffectModule = {
  spec: meshGradientSpec,
  buildPrompt: buildMeshGradientPrompt,
  Demo: MeshGradientDemo,
};
