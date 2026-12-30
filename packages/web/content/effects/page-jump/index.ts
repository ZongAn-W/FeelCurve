import { PageJumpDemo } from "@/components/effects/PageJumpDemo";
import type { EffectModule } from "../types";
import { buildPageJumpPrompt } from "./prompt";
import { pageJumpSpec } from "./spec";

export const pageJump: EffectModule = {
  spec: pageJumpSpec,
  buildPrompt: buildPageJumpPrompt,
  Demo: PageJumpDemo,
};
