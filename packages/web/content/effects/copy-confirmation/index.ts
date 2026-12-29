import { CopyConfirmationDemo } from "@/components/effects/CopyConfirmationDemo";
import type { EffectModule } from "../types";
import { buildCopyConfirmationPrompt } from "./prompt";
import { copyConfirmationSpec } from "./spec";

export const copyConfirmation: EffectModule = {
  spec: copyConfirmationSpec,
  buildPrompt: buildCopyConfirmationPrompt,
  Demo: CopyConfirmationDemo,
};
