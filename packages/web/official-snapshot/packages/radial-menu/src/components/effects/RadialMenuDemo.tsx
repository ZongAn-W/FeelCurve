"use client";

import { defaults } from "../../content/effects/radial-menu/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { RadialMenu } from "./RadialMenu";

export const RadialMenuDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  return (
    <div
      data-demo="radial-menu"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <RadialMenu
        zh={locale === "zh"}
        radius={readNumber(params, "radius", defaults.radius)}
        duration={readNumber(params, "duration", defaults.duration)}
        items={
          locale === "zh" ? ["文字", "图片", "音频", "视频"] : ["Text", "Image", "Audio", "Video"]
        }
      />
    </div>
  );
};
