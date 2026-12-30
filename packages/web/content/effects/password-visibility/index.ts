import { PasswordVisibilityDemo } from "@/components/effects/PasswordVisibilityDemo";
import type { EffectModule } from "../types";
import { buildPasswordVisibilityPrompt } from "./prompt";
import { passwordVisibilitySpec } from "./spec";

export const passwordVisibility: EffectModule = {
  spec: passwordVisibilitySpec,
  buildPrompt: buildPasswordVisibilityPrompt,
  Demo: PasswordVisibilityDemo,
};
