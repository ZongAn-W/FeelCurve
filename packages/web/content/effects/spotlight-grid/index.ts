import { SpotlightGridDemo } from "@/components/effects/SpotlightGridDemo";
import type { EffectModule } from "../types";
import { buildSpotlightGridPrompt } from "./prompt";
import { spotlightGridSpec } from "./spec";

export const spotlightGrid: EffectModule = {
  spec: spotlightGridSpec,
  buildPrompt: buildSpotlightGridPrompt,
  Demo: SpotlightGridDemo,
};
