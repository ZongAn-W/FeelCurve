import { UploadProgressDemo } from "@/components/effects/UploadProgressDemo";
import type { EffectModule } from "../types";
import { buildUploadProgressPrompt } from "./prompt";
import { uploadProgressSpec } from "./spec";

export const uploadProgress: EffectModule = {
  spec: uploadProgressSpec,
  buildPrompt: buildUploadProgressPrompt,
  Demo: UploadProgressDemo,
};
