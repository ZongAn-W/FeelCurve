"use client";
import { defaults } from "../../content/effects/page-slide/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PageSlide } from "./PageSlide";
export const PageSlideDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="page-slide"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <PageSlide
      zh={locale === "zh"}
      scale={readNumber(params, "scale", defaults.scale)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
