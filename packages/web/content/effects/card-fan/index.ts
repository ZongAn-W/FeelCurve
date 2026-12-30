import { CardFanDemo } from "@/components/effects/CardFanDemo";
import type { EffectModule } from "../types";
import { buildCardFanPrompt } from "./prompt";
import { cardFanSpec } from "./spec";

export const cardFan: EffectModule = {
  spec: cardFanSpec,
  buildPrompt: buildCardFanPrompt,
  Demo: CardFanDemo,
};
