import { ExpandableStatusPillDemo } from "@/components/effects/ExpandableStatusPillDemo";
import type { EffectModule } from "../types";
import { buildExpandableStatusPillPrompt } from "./prompt";
import { expandableStatusPillSpec } from "./spec";

export const expandableStatusPill: EffectModule = {
  spec: expandableStatusPillSpec,
  buildPrompt: buildExpandableStatusPillPrompt,
  Demo: ExpandableStatusPillDemo,
};
