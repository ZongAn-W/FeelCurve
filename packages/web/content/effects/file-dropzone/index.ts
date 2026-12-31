import { FileDropzoneDemo } from "@/components/effects/FileDropzoneDemo";
import type { EffectModule } from "../types";
import { buildFileDropzonePrompt } from "./prompt";
import { fileDropzoneSpec } from "./spec";

export const fileDropzone: EffectModule = {
  spec: fileDropzoneSpec,
  buildPrompt: buildFileDropzonePrompt,
  Demo: FileDropzoneDemo,
};
