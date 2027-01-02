"use client";

import { defaults } from "../../content/effects/file-dropzone/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { FileDropzone } from "./FileDropzone";

export const FileDropzoneDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="file-dropzone"
    className="flex w-full justify-center text-sm text-ink"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <FileDropzone
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);
