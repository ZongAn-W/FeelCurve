import { ExpandingSearchDemo } from "@/components/effects/ExpandingSearchDemo";
import type { EffectModule } from "../types";
import { buildExpandingSearchPrompt } from "./prompt";
import { expandingSearchSpec } from "./spec";

export const expandingSearch: EffectModule = {
  spec: expandingSearchSpec,
  buildPrompt: buildExpandingSearchPrompt,
  Demo: ExpandingSearchDemo,
};
