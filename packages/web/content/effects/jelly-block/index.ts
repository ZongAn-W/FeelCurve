import { JellyBlockDemo } from "@/components/effects/JellyBlockDemo";
import type { EffectModule } from "../types";
import { buildJellyBlockPrompt } from "./prompt";
import { jellyBlockSpec } from "./spec";

export const jellyBlock: EffectModule = {
  spec: jellyBlockSpec,
  buildPrompt: buildJellyBlockPrompt,
  Demo: JellyBlockDemo,
};
