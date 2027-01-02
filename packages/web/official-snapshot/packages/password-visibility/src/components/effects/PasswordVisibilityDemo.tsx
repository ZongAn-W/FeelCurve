"use client";
import { defaults } from "../../content/effects/password-visibility/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { PasswordVisibility } from "./PasswordVisibility";
export const PasswordVisibilityDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="password-visibility"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <PasswordVisibility
      zh={locale === "zh"}
      angle={readNumber(params, "angle", defaults.angle)}
      duration={readNumber(params, "duration", defaults.duration)}
      stagger={readNumber(params, "stagger", defaults.stagger)}
      rise={readNumber(params, "rise", defaults.rise)}
      timeout={readNumber(params, "timeout", defaults.timeout)}
    />
  </div>
);
