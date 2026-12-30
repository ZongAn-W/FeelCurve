import { VinylPlayerDemo } from "@/components/effects/VinylPlayerDemo";
import type { EffectModule } from "../types";
import { buildVinylPlayerPrompt } from "./prompt";
import { vinylPlayerSpec } from "./spec";

export const vinylPlayer: EffectModule = {
  spec: vinylPlayerSpec,
  buildPrompt: buildVinylPlayerPrompt,
  Demo: VinylPlayerDemo,
};
