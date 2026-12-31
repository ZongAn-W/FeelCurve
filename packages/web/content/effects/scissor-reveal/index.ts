import { ScissorRevealDemo } from "@/components/effects/ScissorRevealDemo";
import type { EffectModule } from "../types";
import { buildScissorRevealPrompt } from "./prompt";
import { scissorRevealSpec } from "./spec";

export const scissorReveal: EffectModule = {
  spec: scissorRevealSpec,
  buildPrompt: buildScissorRevealPrompt,
  Demo: ScissorRevealDemo,
};
