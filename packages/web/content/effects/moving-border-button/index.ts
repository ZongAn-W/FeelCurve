import { MovingBorderButtonDemo } from "@/components/effects/MovingBorderButtonDemo";
import type { EffectModule } from "../types";
import { buildMovingBorderButtonPrompt } from "./prompt";
import { movingBorderButtonSpec } from "./spec";

export const movingBorderButton: EffectModule = {
  spec: movingBorderButtonSpec,
  buildPrompt: buildMovingBorderButtonPrompt,
  Demo: MovingBorderButtonDemo,
};
