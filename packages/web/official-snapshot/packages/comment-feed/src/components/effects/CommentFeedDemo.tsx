"use client";

import { defaults } from "../../content/effects/comment-feed/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CommentFeed } from "./CommentFeed";

export const CommentFeedDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="comment-feed"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <CommentFeed
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
