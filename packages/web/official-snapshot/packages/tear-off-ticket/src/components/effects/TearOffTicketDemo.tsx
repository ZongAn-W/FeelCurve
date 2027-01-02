"use client";

import { defaults } from "../../content/effects/tear-off-ticket/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TearOffTicket } from "./TearOffTicket";

export const TearOffTicketDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="tear-off-ticket" className="w-full" style={{ maxWidth: compact ? 256 : 354 }}>
    <TearOffTicket
      zh={locale === "zh"}
      compact={compact}
      threshold={readNumber(params, "threshold", defaults.threshold)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
