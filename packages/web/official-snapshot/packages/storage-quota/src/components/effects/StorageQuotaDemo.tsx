"use client";

import { defaults } from "../../content/effects/storage-quota/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { StorageQuota } from "./StorageQuota";

export const StorageQuotaDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="storage-quota"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 376 }}
  >
    <StorageQuota
      compact={compact}
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
