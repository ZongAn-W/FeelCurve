"use client";

import { defaults } from "../../content/effects/spring-checkbox/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { SpringCheckbox } from "./SpringCheckbox";

export const SpringCheckboxDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="spring-checkbox"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <SpringCheckbox
        zh={locale === "zh"}
        shrink={readNumber(params, "shrink", defaults.shrink)}
        duration={readNumber(params, "duration", defaults.duration)}
        items={
          locale === "zh"
            ? ["校对标题", "检查链接", "发布文章"]
            : ["Proofread title", "Check links", "Publish post"]
        }
      />
    </div>
  );
};
