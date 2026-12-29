import { TypewriterDialogDemo } from "@/components/effects/TypewriterDialogDemo";
import type { EffectModule } from "../types";
import { buildTypewriterDialogPrompt } from "./prompt";
import { typewriterDialogSpec } from "./spec";

export const typewriterDialog: EffectModule = {
  spec: typewriterDialogSpec,
  buildPrompt: buildTypewriterDialogPrompt,
  Demo: TypewriterDialogDemo,
};
