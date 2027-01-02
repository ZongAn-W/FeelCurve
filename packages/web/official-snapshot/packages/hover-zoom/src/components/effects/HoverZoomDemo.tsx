"use client";
import { defaults } from "../../content/effects/hover-zoom/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { HoverZoom } from "./HoverZoom";
export const HoverZoomDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="hover-zoom"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <HoverZoom
      zh={locale === "zh"}
      zoom={readNumber(params, "zoom", defaults.zoom)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
