import { ExtendCreateDemo } from "@/components/effects/ExtendCreateDemo";
import type { EffectModule } from "../types";
import { buildExtendCreatePrompt } from "./prompt";
import { extendCreateSpec } from "./spec";

export const extendCreate: EffectModule = {
  spec: extendCreateSpec,
  buildPrompt: buildExtendCreatePrompt,
  Demo: ExtendCreateDemo,
};
