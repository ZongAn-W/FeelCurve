import { SpringCheckboxDemo } from "@/components/effects/SpringCheckboxDemo";
import type { EffectModule } from "../types";
import { buildSpringCheckboxPrompt } from "./prompt";
import { springCheckboxSpec } from "./spec";

export const springCheckbox: EffectModule = {
  spec: springCheckboxSpec,
  buildPrompt: buildSpringCheckboxPrompt,
  Demo: SpringCheckboxDemo,
};
