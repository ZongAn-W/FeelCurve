"use client";
import { defaults } from "../../content/effects/undo-delete/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { UndoDelete } from "./UndoDelete";
export const UndoDeleteDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="undo-delete"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <UndoDelete
      zh={locale === "zh"}
      travel={readNumber(params, "travel", defaults.travel)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
