import { HangingBadgeDemo } from "@/components/effects/HangingBadgeDemo";
import type { EffectModule } from "../types";
import { buildHangingBadgePrompt } from "./prompt";
import { hangingBadgeSpec } from "./spec";

export const hangingBadge: EffectModule = {
  spec: hangingBadgeSpec,
  buildPrompt: buildHangingBadgePrompt,
  Demo: HangingBadgeDemo,
};
