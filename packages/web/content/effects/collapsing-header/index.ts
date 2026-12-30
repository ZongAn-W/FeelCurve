import { CollapsingHeaderDemo } from "@/components/effects/CollapsingHeaderDemo";
import type { EffectModule } from "../types";
import { buildCollapsingHeaderPrompt } from "./prompt";
import { collapsingHeaderSpec } from "./spec";

export const collapsingHeader: EffectModule = {
  spec: collapsingHeaderSpec,
  buildPrompt: buildCollapsingHeaderPrompt,
  Demo: CollapsingHeaderDemo,
};
