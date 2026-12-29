import { PullCordSwitchDemo } from "@/components/effects/PullCordSwitchDemo";
import type { EffectModule } from "../types";
import { buildPullCordSwitchPrompt } from "./prompt";
import { pullCordSwitchSpec } from "./spec";

export const pullCordSwitch: EffectModule = {
  spec: pullCordSwitchSpec,
  buildPrompt: buildPullCordSwitchPrompt,
  Demo: PullCordSwitchDemo,
};
