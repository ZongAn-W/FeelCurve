import { CardShuffleDemo } from "@/components/effects/CardShuffleDemo";
import type { EffectModule } from "../types";
import { buildCardShufflePrompt } from "./prompt";
import { cardShuffleSpec } from "./spec";

export const cardShuffle: EffectModule = {
  spec: cardShuffleSpec,
  buildPrompt: buildCardShufflePrompt,
  Demo: CardShuffleDemo,
};
