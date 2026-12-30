import { TextWaveDemo } from "@/components/effects/TextWaveDemo";
import type { EffectModule } from "../types";
import { buildTextWavePrompt } from "./prompt";
import { textWaveSpec } from "./spec";

export const textWave: EffectModule = {
  spec: textWaveSpec,
  buildPrompt: buildTextWavePrompt,
  Demo: TextWaveDemo,
};
