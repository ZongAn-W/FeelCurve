"use client";

import { defaults } from "../../content/effects/gantt-schedule/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { GanttSchedule } from "./GanttSchedule";

export const GanttScheduleDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="gantt-schedule"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <GanttSchedule
      zh={locale === "zh"}
      radius={readNumber(params, "radius", defaults.radius)}
      duration={readNumber(params, "duration", defaults.duration)}
      lift={readNumber(params, "lift", defaults.lift)}
      trail={readNumber(params, "trail", defaults.trail)}
    />
  </div>
);
