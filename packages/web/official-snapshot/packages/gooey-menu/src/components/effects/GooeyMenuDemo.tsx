"use client";

import { defaults } from "../../content/effects/gooey-menu/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { GooeyMenu } from "./GooeyMenu";

export const GooeyMenuDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="gooey-menu"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <GooeyMenu
      zh={locale === "zh"}
      openMs={readNumber(params, "openMs", defaults.openMs)}
      blur={readNumber(params, "blur", defaults.blur)}
      spread={readNumber(params, "spread", defaults.spread)}
    />
  </div>
);
