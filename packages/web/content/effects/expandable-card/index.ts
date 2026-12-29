import { ExpandableCardDemo } from "@/components/effects/ExpandableCardDemo";
import type { EffectModule } from "../types";
import { buildExpandableCardPrompt } from "./prompt";
import { expandableCardSpec } from "./spec";

export const expandableCard: EffectModule = {
  spec: expandableCardSpec,
  buildPrompt: buildExpandableCardPrompt,
  Demo: ExpandableCardDemo,
};
