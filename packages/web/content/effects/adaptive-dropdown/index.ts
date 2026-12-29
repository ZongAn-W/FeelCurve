import { AdaptiveDropdownDemo } from "@/components/effects/AdaptiveDropdownDemo";
import type { EffectModule } from "../types";
import { buildAdaptiveDropdownPrompt } from "./prompt";
import { adaptiveDropdownSpec } from "./spec";

export const adaptiveDropdown: EffectModule = {
  spec: adaptiveDropdownSpec,
  buildPrompt: buildAdaptiveDropdownPrompt,
  Demo: AdaptiveDropdownDemo,
};
