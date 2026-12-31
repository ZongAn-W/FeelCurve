import { MultiSelectMenuDemo } from "@/components/effects/MultiSelectMenuDemo";
import type { EffectModule } from "../types";
import { buildMultiSelectMenuPrompt } from "./prompt";
import { multiSelectMenuSpec } from "./spec";

export const multiSelectMenu: EffectModule = {
  spec: multiSelectMenuSpec,
  buildPrompt: buildMultiSelectMenuPrompt,
  Demo: MultiSelectMenuDemo,
};
