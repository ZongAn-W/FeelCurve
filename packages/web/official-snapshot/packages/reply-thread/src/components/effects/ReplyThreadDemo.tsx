"use client";

import { defaults } from "../../content/effects/reply-thread/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ReplyThread } from "./ReplyThread";

export const ReplyThreadDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="reply-thread"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <ReplyThread
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
