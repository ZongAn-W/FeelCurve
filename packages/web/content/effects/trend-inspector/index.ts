import { TrendInspectorDemo } from "@/components/effects/TrendInspectorDemo";
import type { EffectModule } from "../types";
import { buildTrendInspectorPrompt } from "./prompt";
import { trendInspectorSpec } from "./spec";

export const trendInspector: EffectModule = {
  spec: trendInspectorSpec,
  buildPrompt: buildTrendInspectorPrompt,
  Demo: TrendInspectorDemo,
};
