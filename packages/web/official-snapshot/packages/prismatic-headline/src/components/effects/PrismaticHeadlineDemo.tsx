"use client";

import { defaults } from "../../content/effects/prismatic-headline/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PrismaticHeadline } from "./PrismaticHeadline";

export const PrismaticHeadlineDemo: EffectModule["Demo"] = ({ params, locale, compact, stageTheme }) => (
  <div data-demo="prismatic-headline" className="w-full" style={{ maxWidth: compact ? 268 : 408 }}>
    <PrismaticHeadline
      zh={locale === "zh"}
      dark={stageTheme === "dark"}
      radius={readNumber(params, "radius", defaults.radius)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
