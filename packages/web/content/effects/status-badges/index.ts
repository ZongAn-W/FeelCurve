import { StatusBadgesDemo } from "@/components/effects/StatusBadgesDemo";
import type { EffectModule } from "../types";
import { buildStatusBadgesPrompt } from "./prompt";
import { statusBadgesSpec } from "./spec";

export const statusBadges: EffectModule = {
  spec: statusBadgesSpec,
  buildPrompt: buildStatusBadgesPrompt,
  Demo: StatusBadgesDemo,
};
