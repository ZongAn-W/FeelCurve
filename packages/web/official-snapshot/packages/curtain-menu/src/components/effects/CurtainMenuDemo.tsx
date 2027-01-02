"use client";

import { defaults } from "../../content/effects/curtain-menu/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CurtainMenu } from "./CurtainMenu";

export const CurtainMenuDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div data-demo="curtain-menu" className="w-full" style={{ maxWidth: compact ? 268 : 392 }}>
    <CurtainMenu
      zh={locale === "zh"}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
