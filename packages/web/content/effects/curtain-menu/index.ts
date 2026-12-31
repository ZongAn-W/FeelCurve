import { CurtainMenuDemo } from "@/components/effects/CurtainMenuDemo";
import type { EffectModule } from "../types";
import { buildCurtainMenuPrompt } from "./prompt";
import { curtainMenuSpec } from "./spec";

export const curtainMenu: EffectModule = {
  spec: curtainMenuSpec,
  buildPrompt: buildCurtainMenuPrompt,
  Demo: CurtainMenuDemo,
};
