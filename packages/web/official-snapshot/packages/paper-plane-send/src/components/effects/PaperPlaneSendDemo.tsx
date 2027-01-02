"use client";
import { defaults } from "../../content/effects/paper-plane-send/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PaperPlaneSend } from "./PaperPlaneSend";
export const PaperPlaneSendDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="paper-plane-send"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <PaperPlaneSend
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
