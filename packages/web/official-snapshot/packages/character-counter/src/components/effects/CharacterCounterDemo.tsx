"use client";

import { useState } from "react";
import { defaults } from "../../content/effects/character-counter/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CharacterCounter } from "./CharacterCounter";

export const CharacterCounterDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, set] = useState("");
  return (
    <div
      data-demo="character-counter"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <CharacterCounter
        zh={locale === "zh"}
        limit={readNumber(params, "limit", defaults.limit)}
        duration={readNumber(params, "duration", defaults.duration)}
        value={value}
        onChange={set}
      />
    </div>
  );
};
