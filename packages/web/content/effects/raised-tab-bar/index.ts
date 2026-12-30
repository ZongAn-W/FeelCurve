import { RaisedTabBarDemo } from "@/components/effects/RaisedTabBarDemo";
import type { EffectModule } from "../types";
import { buildRaisedTabBarPrompt } from "./prompt";
import { raisedTabBarSpec } from "./spec";

export const raisedTabBar: EffectModule = {
  spec: raisedTabBarSpec,
  buildPrompt: buildRaisedTabBarPrompt,
  Demo: RaisedTabBarDemo,
};
