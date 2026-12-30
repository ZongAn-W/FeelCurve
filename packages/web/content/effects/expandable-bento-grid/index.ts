import { ExpandableBentoGridDemo } from "@/components/effects/ExpandableBentoGridDemo";
import type { EffectModule } from "../types";
import { buildExpandableBentoGridPrompt } from "./prompt";
import { expandableBentoGridSpec } from "./spec";

export const expandableBentoGrid: EffectModule = {
  spec: expandableBentoGridSpec,
  buildPrompt: buildExpandableBentoGridPrompt,
  Demo: ExpandableBentoGridDemo,
};
