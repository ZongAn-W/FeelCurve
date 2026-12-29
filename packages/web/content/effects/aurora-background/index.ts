import { AuroraBackgroundDemo } from "@/components/effects/AuroraBackgroundDemo";
import type { EffectModule } from "../types";
import { buildAuroraBackgroundPrompt } from "./prompt";
import { auroraBackgroundSpec } from "./spec";

export const auroraBackground: EffectModule = {
  spec: auroraBackgroundSpec,
  buildPrompt: buildAuroraBackgroundPrompt,
  Demo: AuroraBackgroundDemo,
};
