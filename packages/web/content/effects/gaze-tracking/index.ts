import { GazeTrackingDemo } from "@/components/effects/GazeTrackingDemo";
import type { EffectModule } from "../types";
import { buildGazeTrackingPrompt } from "./prompt";
import { gazeTrackingSpec } from "./spec";

export const gazeTracking: EffectModule = {
  spec: gazeTrackingSpec,
  buildPrompt: buildGazeTrackingPrompt,
  Demo: GazeTrackingDemo,
};
