import { ScrollCardStackDemo } from "@/components/effects/ScrollCardStackDemo";
import type { EffectModule } from "../types";
import { buildScrollCardStackPrompt } from "./prompt";
import { scrollCardStackSpec } from "./spec";

export const scrollCardStack: EffectModule = {
  spec: scrollCardStackSpec,
  buildPrompt: buildScrollCardStackPrompt,
  Demo: ScrollCardStackDemo,
};
