import { HighlightSearchDemo } from "@/components/effects/HighlightSearchDemo";
import type { EffectModule } from "../types";
import { buildHighlightSearchPrompt } from "./prompt";
import { highlightSearchSpec } from "./spec";

export const highlightSearch: EffectModule = {
  spec: highlightSearchSpec,
  buildPrompt: buildHighlightSearchPrompt,
  Demo: HighlightSearchDemo,
};
