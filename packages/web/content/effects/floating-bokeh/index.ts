import { FloatingBokehDemo } from "@/components/effects/FloatingBokehDemo";
import type { EffectModule } from "../types";
import { buildFloatingBokehPrompt } from "./prompt";
import { floatingBokehSpec } from "./spec";

export const floatingBokeh: EffectModule = {
  spec: floatingBokehSpec,
  buildPrompt: buildFloatingBokehPrompt,
  Demo: FloatingBokehDemo,
};
