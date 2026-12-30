import { FloatingDragCardDemo } from "@/components/effects/FloatingDragCardDemo";
import type { EffectModule } from "../types";
import { buildFloatingDragCardPrompt } from "./prompt";
import { floatingDragCardSpec } from "./spec";

export const floatingDragCard: EffectModule = {
  spec: floatingDragCardSpec,
  buildPrompt: buildFloatingDragCardPrompt,
  Demo: FloatingDragCardDemo,
};
