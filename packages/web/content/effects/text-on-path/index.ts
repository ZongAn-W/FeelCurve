import { TextOnPathDemo } from "@/components/effects/TextOnPathDemo";
import type { EffectModule } from "../types";
import { buildTextOnPathPrompt } from "./prompt";
import { textOnPathSpec } from "./spec";

export const textOnPath: EffectModule = {
  spec: textOnPathSpec,
  buildPrompt: buildTextOnPathPrompt,
  Demo: TextOnPathDemo,
};
