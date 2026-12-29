import { ClipRevealHeadlineDemo } from "@/components/effects/ClipRevealHeadlineDemo";
import type { EffectModule } from "../types";
import { buildClipRevealHeadlinePrompt } from "./prompt";
import { clipRevealHeadlineSpec } from "./spec";

export const clipRevealHeadline: EffectModule = {
  spec: clipRevealHeadlineSpec,
  buildPrompt: buildClipRevealHeadlinePrompt,
  Demo: ClipRevealHeadlineDemo,
};
