"use client";

import { defaults } from "../../content/effects/fly-to-cart/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FlyToCart } from "./FlyToCart";

export const FlyToCartDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="fly-to-cart"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <FlyToCart
      zh={locale === "zh"}
      flyMs={readNumber(params, "flyMs", defaults.flyMs)}
      lift={readNumber(params, "lift", defaults.lift)}
      itemSize={readNumber(params, "itemSize", defaults.itemSize)}
    />
  </div>
);
