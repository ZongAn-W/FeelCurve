import { HolographicCardDemo } from "@/components/effects/HolographicCardDemo";
import type { EffectModule } from "../types";
import { buildHolographicCardPrompt } from "./prompt";
import { holographicCardSpec } from "./spec";

export const holographicCard: EffectModule = {
  spec: holographicCardSpec,
  buildPrompt: buildHolographicCardPrompt,
  Demo: HolographicCardDemo,
};
