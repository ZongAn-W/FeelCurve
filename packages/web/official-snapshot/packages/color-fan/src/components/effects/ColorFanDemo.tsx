"use client";

import { defaults } from "../../content/effects/color-fan/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ColorFan } from "./ColorFan";

export const ColorFanDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="color-fan"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 344 }}
    >
      <ColorFan
        compact={compact}
        zh={locale === "zh"}
        playingCards={params.cards === true}
        spread={readNumber(params, "spread", defaults.spread)}
        duration={readNumber(params, "duration", defaults.duration)}
        colors={["#E65453", "#FA9934", "#00A788", "#3777EC", "#9255DC"]}
      />
    </div>
  );
};
