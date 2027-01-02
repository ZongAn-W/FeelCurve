"use client";
import { defaults } from "../../content/effects/page-wipe/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PageWipe } from "./PageWipe";
export const PageWipeDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="page-wipe"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <PageWipe
      zh={locale === "zh"}
      pause={readNumber(params, "pause", defaults.pause)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
