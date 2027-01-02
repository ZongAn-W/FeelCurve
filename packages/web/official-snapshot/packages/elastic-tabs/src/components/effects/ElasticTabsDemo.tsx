"use client";

import { defaults } from "../../content/effects/elastic-tabs/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ElasticTabs } from "./ElasticTabs";

export const ElasticTabsDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="elastic-tabs"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <ElasticTabs
      zh={locale === "zh"}
      duration={readNumber(params, "duration", defaults.duration)}
        stretch={readNumber(params, "stretch", defaults.stretch)}
        gap={readNumber(params, "gap", defaults.gap)}
    />
  </div>
);
