"use client";

import { defaults } from "../../content/effects/event-timeline/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { EventTimeline } from "./EventTimeline";

export const EventTimelineDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="event-timeline"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 376 }}
  >
    <EventTimeline
      compact={compact}
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
