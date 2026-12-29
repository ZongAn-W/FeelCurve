import { ElasticTabsDemo } from "@/components/effects/ElasticTabsDemo";
import type { EffectModule } from "../types";
import { buildElasticTabsPrompt } from "./prompt";
import { elasticTabsSpec } from "./spec";

export const elasticTabs: EffectModule = {
  spec: elasticTabsSpec,
  buildPrompt: buildElasticTabsPrompt,
  Demo: ElasticTabsDemo,
};
