"use client";

import { defaults } from "../../content/effects/typewriter-dialog/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { TypewriterDialog } from "./TypewriterDialog";

export const TypewriterDialogDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="typewriter-dialog"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 316 }}
  >
    <TypewriterDialog
      zh={locale === "zh"}
      typeMs={readNumber(params, "typeMs", defaults.typeMs)}
        deleteMs={readNumber(params, "deleteMs", defaults.deleteMs)}
        holdMs={readNumber(params, "holdMs", defaults.holdMs)}
    />
  </div>
);
