import { VariableFontHoverDemo } from "@/components/effects/VariableFontHoverDemo";
import type { EffectModule } from "../types";
import { buildVariableFontHoverPrompt } from "./prompt";
import { variableFontHoverSpec } from "./spec";

export const variableFontHover: EffectModule = {
  spec: variableFontHoverSpec,
  buildPrompt: buildVariableFontHoverPrompt,
  Demo: VariableFontHoverDemo,
};
