import { ExpandingPanelsDemo } from "@/components/effects/ExpandingPanelsDemo";
import type { EffectModule } from "../types";
import { buildExpandingPanelsPrompt } from "./prompt";
import { expandingPanelsSpec } from "./spec";

export const expandingPanels: EffectModule = {
  spec: expandingPanelsSpec,
  buildPrompt: buildExpandingPanelsPrompt,
  Demo: ExpandingPanelsDemo,
};
