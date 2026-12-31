"use client";

import { SpotlightCard } from "@/components/effects/SpotlightCard";
import { SPOTLIGHT } from "@/content/effects/spotlight-card/constants";
import {
  readBool,
  readNumber,
  type Params,
} from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";

export function SpotlightCardDemo({
  params,
  locale,
}: {
  params: Params;
  locale: Locale;
  compact?: boolean;
}) {
  return (
    <SpotlightCard
      className="text-center"
      title={
        <>
          <span className="motion-reduce:hidden">
            <span className="pointer-only">
              {locale === "zh" ? "移动指针试试" : "Move your pointer"}
            </span>
            <span className="touch-only">
              {locale === "zh" ? "在卡片上拖动" : "Drag across the card"}
            </span>
          </span>
          <span className="hidden motion-reduce:inline">
            {locale === "zh" ? "光斑卡片" : "Spotlight Card"}
          </span>
        </>
      }
      spotlightSize={readNumber(params, "size", SPOTLIGHT.defaults.size)}
      intensity={readNumber(
        params,
        "intensity",
        SPOTLIGHT.defaults.intensity,
      )}
      tilt={readNumber(params, "tilt", SPOTLIGHT.defaults.tilt)}
      scale={readNumber(params, "scale", SPOTLIGHT.defaults.scale)}
      contentDepth={readNumber(params, "contentDepth", SPOTLIGHT.defaults.contentDepth)}
      borderHighlight={readBool(
        params,
        "borderHighlight",
        SPOTLIGHT.defaults.borderHighlight,
      )}
    />
  );
}
