"use client";
import { defaults } from "../../content/effects/notification-bell/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { NotificationBell } from "./NotificationBell";
export const NotificationBellDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="notification-bell"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <NotificationBell
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
