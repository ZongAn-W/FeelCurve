import { TimeAdjusterDemo } from "@/components/effects/TimeAdjusterDemo";
import type { EffectModule } from "../types";
import { buildTimeAdjusterPrompt } from "./prompt";
import { timeAdjusterSpec } from "./spec";

export const timeAdjuster: EffectModule = {
  spec: timeAdjusterSpec,
  buildPrompt: buildTimeAdjusterPrompt,
  Demo: TimeAdjusterDemo,
};
