import { UptimeHistoryDemo } from "@/components/effects/UptimeHistoryDemo";
import type { EffectModule } from "../types";
import { buildUptimeHistoryPrompt } from "./prompt";
import { uptimeHistorySpec } from "./spec";

export const uptimeHistory: EffectModule = {
  spec: uptimeHistorySpec,
  buildPrompt: buildUptimeHistoryPrompt,
  Demo: UptimeHistoryDemo,
};
