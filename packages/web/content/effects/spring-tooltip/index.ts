import { SpringTooltipDemo } from "@/components/effects/SpringTooltipDemo";
import type { EffectModule } from "../types";
import { buildSpringTooltipPrompt } from "./prompt";
import { springTooltipSpec } from "./spec";

export const springTooltip: EffectModule = {
  spec: springTooltipSpec,
  buildPrompt: buildSpringTooltipPrompt,
  Demo: SpringTooltipDemo,
};
