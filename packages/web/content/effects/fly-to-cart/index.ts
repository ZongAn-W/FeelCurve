import { FlyToCartDemo } from "@/components/effects/FlyToCartDemo";
import type { EffectModule } from "../types";
import { buildFlyToCartPrompt } from "./prompt";
import { flyToCartSpec } from "./spec";

export const flyToCart: EffectModule = {
  spec: flyToCartSpec,
  buildPrompt: buildFlyToCartPrompt,
  Demo: FlyToCartDemo,
};
