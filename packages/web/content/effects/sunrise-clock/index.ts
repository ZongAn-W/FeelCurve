import { SunriseClockDemo } from "@/components/effects/SunriseClockDemo";
import type { EffectModule } from "../types";
import { buildSunriseClockPrompt } from "./prompt";
import { sunriseClockSpec } from "./spec";

export const sunriseClock: EffectModule = {
  spec: sunriseClockSpec,
  buildPrompt: buildSunriseClockPrompt,
  Demo: SunriseClockDemo,
};
