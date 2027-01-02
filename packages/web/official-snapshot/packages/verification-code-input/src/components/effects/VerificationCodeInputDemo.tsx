"use client";

import { useState } from "react";
import { defaults } from "../../content/effects/verification-code-input/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { VerificationCodeInput } from "./VerificationCodeInput";

export const VerificationCodeInputDemo: EffectModule["Demo"] = ({ params, locale, compact }) => {
  const [value, set] = useState("");
  return (
    <div
      data-demo="verification-code-input"
      className="flex w-full items-center justify-center text-ink text-sm select-none"
      style={{ maxWidth: compact ? 272 : 316 }}
    >
      <VerificationCodeInput
        zh={locale === "zh"}
        lift={readNumber(params, "lift", defaults.lift)}
        duration={readNumber(params, "duration", defaults.duration)}
        value={value}
        onChange={set}
      />
    </div>
  );
};
