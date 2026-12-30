import { ExplodedCardDemo } from "@/components/effects/ExplodedCardDemo";
import type { EffectModule } from "../types";
import { buildExplodedCardPrompt } from "./prompt";
import { explodedCardSpec } from "./spec";

export const explodedCard: EffectModule = {
  spec: explodedCardSpec,
  buildPrompt: buildExplodedCardPrompt,
  Demo: ExplodedCardDemo,
};
