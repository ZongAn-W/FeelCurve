"use client";

import { defaults } from "../../content/effects/expandable-card/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ExpandableCard } from "./ExpandableCard";

export const ExpandableCardDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="expandable-card"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <ExpandableCard
        zh={locale === "zh"}
        width={readNumber(params, "width", defaults.width)}
        duration={readNumber(params, "duration", defaults.duration)}
        title={locale === "zh" ? "海边散步" : "Coast walk"}
        description={
          locale === "zh"
            ? "沿着海湾走到灯塔，全程 3 公里。"
            : "Follow the bay to the lighthouse. 3 km round trip."
        }
        cover="radial-gradient(circle at 60% 35%,#ffe4a0 0 12%,transparent 13%),linear-gradient(155deg,transparent 65%,#075376 65%),linear-gradient(#f5826e,#fdc094 55%,#26b0b4 55%)"
      />
    </div>
  );
};
