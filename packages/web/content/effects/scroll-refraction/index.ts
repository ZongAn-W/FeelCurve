import { ScrollRefractionDemo } from "@/components/effects/ScrollRefractionDemo";
import type { EffectModule } from "../types";
import { buildScrollRefractionPrompt } from "./prompt";
import { scrollRefractionSpec } from "./spec";

export const scrollRefraction: EffectModule = {
  spec: scrollRefractionSpec,
  buildPrompt: buildScrollRefractionPrompt,
  Demo: ScrollRefractionDemo,
};
