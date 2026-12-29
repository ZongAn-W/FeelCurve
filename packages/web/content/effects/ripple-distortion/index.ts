import { RippleDistortionDemo } from "@/components/effects/RippleDistortionDemo";
import type { EffectModule } from "../types";
import { buildRippleDistortionPrompt } from "./prompt";
import { rippleDistortionSpec } from "./spec";

export const rippleDistortion: EffectModule = {
  spec: rippleDistortionSpec,
  buildPrompt: buildRippleDistortionPrompt,
  Demo: RippleDistortionDemo,
};
