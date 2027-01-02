"use client";

import { defaults } from "../../content/effects/directional-reveal/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { DirectionalReveal } from "./DirectionalReveal";

export const DirectionalRevealDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="directional-reveal"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <DirectionalReveal
        zh={locale === "zh"}
        travel={readNumber(params, "travel", defaults.travel)}
        duration={readNumber(params, "duration", defaults.duration)}
        title={locale === "zh" ? "晚霞" : "Afterglow"}
        description={
          locale === "zh"
            ? "日落前的湖面，摄于六月。"
            : "June light on the lake just before sunset."
        }
        cover="radial-gradient(circle at 68% 40%,#ffe4a8 0 11%,transparent 11.4%),linear-gradient(25deg,#303957 0 34%,transparent 34%),linear-gradient(-22deg,#585582 0 30%,transparent 30%),linear-gradient(#ae79bb,#ffaf81 63%,#ec8c84 63%,#877dac)"
      />
    </div>
  );
};
