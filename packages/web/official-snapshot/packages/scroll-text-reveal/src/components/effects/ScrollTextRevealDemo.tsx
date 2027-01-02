"use client";

import { scrollTextRevealDefaults as defaults } from "../../content/effects/scroll-text-reveal/constants";
import { sceneLabels } from "../../content/effects/shared/scroll";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ScrollTextReveal } from "./ScrollTextReveal";

export const ScrollTextRevealDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <ScrollTextReveal
    compact={compact}
    label={sceneLabels[locale]}
    opacity={readNumber(params, "opacity", defaults.opacity)}
    width={readNumber(params, "width", defaults.width)}
    blur={readNumber(params, "blur", defaults.blur)}
    distance={readNumber(params, "distance", defaults.distance)}
    text={locale === "zh"
      ? "天刚亮，雾从松林间散开。山路绕过湖岸，通往雪线。"
      : "At dawn, mist lifts from the pines. The trail winds past the lake toward the snow."}
  />
);
