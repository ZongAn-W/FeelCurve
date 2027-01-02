"use client";
import { defaults } from "../../content/effects/collapsible-sidebar/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { CollapsibleSidebar } from "./CollapsibleSidebar";
export const CollapsibleSidebarDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="collapsible-sidebar"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <CollapsibleSidebar
      zh={locale === "zh"}
      width={readNumber(params, "width", defaults.width)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
