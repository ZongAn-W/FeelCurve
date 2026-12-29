import { FloatingLabelInputDemo } from "@/components/effects/FloatingLabelInputDemo";
import type { EffectModule } from "../types";
import { buildFloatingLabelInputPrompt } from "./prompt";
import { floatingLabelInputSpec } from "./spec";

export const floatingLabelInput: EffectModule = {
  spec: floatingLabelInputSpec,
  buildPrompt: buildFloatingLabelInputPrompt,
  Demo: FloatingLabelInputDemo,
};
