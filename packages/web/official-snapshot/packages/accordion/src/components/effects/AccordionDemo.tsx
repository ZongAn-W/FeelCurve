"use client";

import { defaults } from "../../content/effects/accordion/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { Accordion } from "./Accordion";

export const AccordionDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="accordion"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <Accordion
      zh={locale === "zh"}
      itemCount={readNumber(params, "itemCount", defaults.itemCount)}
      duration={readNumber(params, "duration", defaults.duration)}
      gap={readNumber(params, "gap", defaults.gap)}
      compact={compact}
    />
  </div>
);
