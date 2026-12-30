import { ClickRippleDemo } from "@/components/effects/ClickRippleDemo";
import type { EffectModule } from "../types";
import { buildClickRipplePrompt } from "./prompt";
import { clickRippleSpec } from "./spec";

export const clickRipple: EffectModule = {
  spec: clickRippleSpec,
  buildPrompt: buildClickRipplePrompt,
  Demo: ClickRippleDemo,
};
