import { CartUpdatesDemo } from "@/components/effects/CartUpdatesDemo";
import type { EffectModule } from "../types";
import { buildCartUpdatesPrompt } from "./prompt";
import { cartUpdatesSpec } from "./spec";

export const cartUpdates: EffectModule = {
  spec: cartUpdatesSpec,
  buildPrompt: buildCartUpdatesPrompt,
  Demo: CartUpdatesDemo,
};
