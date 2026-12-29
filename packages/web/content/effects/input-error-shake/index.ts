import { InputErrorShakeDemo } from "@/components/effects/InputErrorShakeDemo";
import type { EffectModule } from "../types";
import { buildInputErrorShakePrompt } from "./prompt";
import { inputErrorShakeSpec } from "./spec";

export const inputErrorShake: EffectModule = {
  spec: inputErrorShakeSpec,
  buildPrompt: buildInputErrorShakePrompt,
  Demo: InputErrorShakeDemo,
};
