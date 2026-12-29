import { ElasticSliderDemo } from "@/components/effects/ElasticSliderDemo";
import type { EffectModule } from "../types";
import { buildElasticSliderPrompt } from "./prompt";
import { elasticSliderSpec } from "./spec";

export const elasticSlider: EffectModule = {
  spec: elasticSliderSpec,
  buildPrompt: buildElasticSliderPrompt,
  Demo: ElasticSliderDemo,
};
