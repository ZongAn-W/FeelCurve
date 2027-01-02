"use client";

import { defaults } from "../../content/effects/moving-underline-links/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { MovingUnderlineLinks } from "./MovingUnderlineLinks";

export const MovingUnderlineLinksDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="moving-underline-links"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <MovingUnderlineLinks
      zh={locale === "zh"}
      thickness={readNumber(params, "thickness", defaults.thickness)}
        duration={readNumber(params, "duration", defaults.duration)}
        offset={readNumber(params, "offset", defaults.offset)}
    />
  </div>
);
