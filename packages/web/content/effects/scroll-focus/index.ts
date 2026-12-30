import { ScrollFocusDemo } from "@/components/effects/ScrollFocusDemo";
import type { EffectModule } from "../types";
import { buildScrollFocusPrompt } from "./prompt";
import { scrollFocusSpec } from "./spec";

export const scrollFocus: EffectModule = {
  spec: scrollFocusSpec,
  buildPrompt: buildScrollFocusPrompt,
  Demo: ScrollFocusDemo,
};
