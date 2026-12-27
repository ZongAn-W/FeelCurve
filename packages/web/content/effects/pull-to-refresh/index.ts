import { PullToRefreshDemo } from "@/components/effects/PullToRefreshDemo";
import type { EffectModule } from "../types";
import { buildPullToRefreshPrompt } from "./prompt";
import { pullToRefreshSpec } from "./spec";

export const pullToRefresh: EffectModule = {
  spec: pullToRefreshSpec,
  buildPrompt: buildPullToRefreshPrompt,
  Demo: PullToRefreshDemo,
};
