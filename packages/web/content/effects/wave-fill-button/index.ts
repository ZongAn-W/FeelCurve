import { WaveFillButtonDemo } from "@/components/effects/WaveFillButtonDemo";
import type { EffectModule } from "../types";
import { buildWaveFillButtonPrompt } from "./prompt";
import { waveFillButtonSpec } from "./spec";

export const waveFillButton: EffectModule = {
  spec: waveFillButtonSpec,
  buildPrompt: buildWaveFillButtonPrompt,
  Demo: WaveFillButtonDemo,
};
