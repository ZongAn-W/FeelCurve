import { CornerPeelDemo } from "@/components/effects/CornerPeelDemo";
import type { EffectModule } from "../types";
import { buildCornerPeelPrompt } from "./prompt";
import { cornerPeelSpec } from "./spec";

export const cornerPeel: EffectModule = {
  spec: cornerPeelSpec,
  buildPrompt: buildCornerPeelPrompt,
  Demo: CornerPeelDemo,
};
