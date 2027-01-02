"use client";

import { defaults } from "../../content/effects/expandable-status-pill/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ExpandableStatusPill } from "./ExpandableStatusPill";

export const ExpandableStatusPillDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="expandable-status-pill"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <ExpandableStatusPill
        zh={locale === "zh"}
        width={readNumber(params, "width", defaults.width)}
        duration={readNumber(params, "duration", defaults.duration)}
        messages={
          locale === "zh"
            ? ["照片已导出", "收到新评论", "备份已完成"]
            : ["Photos exported", "New comment", "Backup complete"]
        }
      />
    </div>
  );
};
