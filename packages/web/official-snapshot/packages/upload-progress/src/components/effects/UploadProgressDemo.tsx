"use client";

import { defaults } from "../../content/effects/upload-progress/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { UploadProgress } from "./UploadProgress";

export const UploadProgressDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="upload-progress"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 272 : 356 }}
  >
    <UploadProgress
      zh={locale === "zh"}
      size={readNumber(params, "size", defaults.size)}
      progressMs={readNumber(params, "progressMs", defaults.progressMs)}
      successMs={readNumber(params, "successMs", defaults.successMs)}
    />
  </div>
);
