"use client";

import { useState } from "react";
import { defaults } from "../../content/effects/expanding-search/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { ExpandingSearch } from "./ExpandingSearch";

export const ExpandingSearchDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [query, set] = useState("");
  return (
    <div
      data-demo="expanding-search"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <ExpandingSearch
        zh={locale === "zh"}
        width={readNumber(params, "width", defaults.width)}
        duration={readNumber(params, "duration", defaults.duration)}
        query={query}
        onChange={set}
      />
    </div>
  );
};
