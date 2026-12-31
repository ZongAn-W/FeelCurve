import { RadarProfileDemo } from "@/components/effects/RadarProfileDemo";
import type { EffectModule } from "../types";
import { buildRadarProfilePrompt } from "./prompt";
import { radarProfileSpec } from "./spec";

export const radarProfile: EffectModule = {
  spec: radarProfileSpec,
  buildPrompt: buildRadarProfilePrompt,
  Demo: RadarProfileDemo,
};
