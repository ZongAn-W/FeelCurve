import { IconMorphDemo } from "@/components/effects/IconMorphDemo";
import type { EffectModule } from "../types";
import { buildIconMorphPrompt } from "./prompt";
import { iconMorphSpec } from "./spec";

export const iconMorph: EffectModule = {
  spec: iconMorphSpec,
  buildPrompt: buildIconMorphPrompt,
  Demo: IconMorphDemo,
};
