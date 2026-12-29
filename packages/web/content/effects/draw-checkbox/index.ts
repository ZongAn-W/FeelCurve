import { DrawCheckboxDemo } from "@/components/effects/DrawCheckboxDemo";
import type { EffectModule } from "../types";
import { buildDrawCheckboxPrompt } from "./prompt";
import { drawCheckboxSpec } from "./spec";

export const drawCheckbox: EffectModule = {
  spec: drawCheckboxSpec,
  buildPrompt: buildDrawCheckboxPrompt,
  Demo: DrawCheckboxDemo,
};
