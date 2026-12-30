import { InfiniteMarqueeDemo } from "@/components/effects/InfiniteMarqueeDemo";
import type { EffectModule } from "../types";
import { buildInfiniteMarqueePrompt } from "./prompt";
import { infiniteMarqueeSpec } from "./spec";

export const infiniteMarquee: EffectModule = {
  spec: infiniteMarqueeSpec,
  buildPrompt: buildInfiniteMarqueePrompt,
  Demo: InfiniteMarqueeDemo,
};
