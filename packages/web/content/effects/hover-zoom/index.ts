import { HoverZoomDemo } from "@/components/effects/HoverZoomDemo";
import type { EffectModule } from "../types";
import { buildHoverZoomPrompt } from "./prompt";
import { hoverZoomSpec } from "./spec";

export const hoverZoom: EffectModule = {
  spec: hoverZoomSpec,
  buildPrompt: buildHoverZoomPrompt,
  Demo: HoverZoomDemo,
};
