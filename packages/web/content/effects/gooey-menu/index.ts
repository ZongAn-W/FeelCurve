import { GooeyMenuDemo } from "@/components/effects/GooeyMenuDemo";
import type { EffectModule } from "../types";
import { buildGooeyMenuPrompt } from "./prompt";
import { gooeyMenuSpec } from "./spec";

export const gooeyMenu: EffectModule = {
  spec: gooeyMenuSpec,
  buildPrompt: buildGooeyMenuPrompt,
  Demo: GooeyMenuDemo,
};
