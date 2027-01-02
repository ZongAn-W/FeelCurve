"use client";

import { useState } from "react";
import { defaults } from "../../content/effects/cart-updates/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CartUpdates } from "./CartUpdates";

export const CartUpdatesDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [counts, setCounts] = useState([1, 0]);
  return (
    <div
      data-demo="cart-updates"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <CartUpdates
        zh={locale === "zh"}
        items={[
          { name: locale === "zh" ? "拿铁" : "Latte", price: 12 },
          { name: locale === "zh" ? "可颂" : "Croissant", price: 8 },
        ]}
        width={readNumber(params, "width", defaults.width)}
        duration={readNumber(params, "duration", defaults.duration)}
        counts={counts}
        onChange={setCounts}
      />
    </div>
  );
};
