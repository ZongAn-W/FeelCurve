import { CompositionGridDemo } from "@/components/effects/CompositionGridDemo";
import type { EffectModule } from "../types";
import { buildCompositionGridPrompt } from "./prompt";
import { compositionGridSpec } from "./spec";

export const compositionGrid: EffectModule = {
  spec: compositionGridSpec,
  buildPrompt: buildCompositionGridPrompt,
  Demo: CompositionGridDemo,
};
