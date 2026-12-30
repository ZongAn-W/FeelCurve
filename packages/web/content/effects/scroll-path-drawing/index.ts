import { ScrollPathDrawingDemo } from "@/components/effects/ScrollPathDrawingDemo";
import type { EffectModule } from "../types";
import { buildScrollPathDrawingPrompt } from "./prompt";
import { scrollPathDrawingSpec } from "./spec";

export const scrollPathDrawing: EffectModule = {
  spec: scrollPathDrawingSpec,
  buildPrompt: buildScrollPathDrawingPrompt,
  Demo: ScrollPathDrawingDemo,
};
