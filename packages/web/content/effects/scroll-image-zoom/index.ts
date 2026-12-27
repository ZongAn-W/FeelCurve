import { ScrollImageZoomDemo } from "@/components/effects/ScrollImageZoomDemo";
import type { EffectModule } from "../types";
import { buildScrollImageZoomPrompt } from "./prompt";
import { scrollImageZoomSpec } from "./spec";

export const scrollImageZoom: EffectModule = {
  spec: scrollImageZoomSpec,
  buildPrompt: buildScrollImageZoomPrompt,
  Demo: ScrollImageZoomDemo,
};
