import { VerificationCodeInputDemo } from "@/components/effects/VerificationCodeInputDemo";
import type { EffectModule } from "../types";
import { buildVerificationCodeInputPrompt } from "./prompt";
import { verificationCodeInputSpec } from "./spec";

export const verificationCodeInput: EffectModule = {
  spec: verificationCodeInputSpec,
  buildPrompt: buildVerificationCodeInputPrompt,
  Demo: VerificationCodeInputDemo,
};
