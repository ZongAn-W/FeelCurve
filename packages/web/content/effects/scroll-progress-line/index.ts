import { ScrollProgressLineDemo } from "@/components/effects/ScrollProgressLineDemo";
import type { EffectModule } from "../types";
import { buildScrollProgressLinePrompt } from "./prompt";
import { scrollProgressLineSpec } from "./spec";

export const scrollProgressLine: EffectModule = {
  spec: scrollProgressLineSpec,
  buildPrompt: buildScrollProgressLinePrompt,
  Demo: ScrollProgressLineDemo,
};
