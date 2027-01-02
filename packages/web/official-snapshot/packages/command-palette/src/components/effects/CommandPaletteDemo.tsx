"use client";

import { defaults } from "../../content/effects/command-palette/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CommandPalette } from "./CommandPalette";

export const CommandPaletteDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="command-palette"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <CommandPalette
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
