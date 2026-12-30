import { RadarSweepDemo } from "@/components/effects/RadarSweepDemo";
import type { EffectModule } from "../types";
import { buildRadarSweepPrompt } from "./prompt";
import { radarSweepSpec } from "./spec";

export const radarSweep: EffectModule = {
  spec: radarSweepSpec,
  buildPrompt: buildRadarSweepPrompt,
  Demo: RadarSweepDemo,
};
