import { TextRepulsionDemo } from "@/components/effects/TextRepulsionDemo";
import type { EffectModule } from "../types";
import { buildTextRepulsionPrompt } from "./prompt";
import { textRepulsionSpec } from "./spec";

export const textRepulsion: EffectModule = {
  spec: textRepulsionSpec,
  buildPrompt: buildTextRepulsionPrompt,
  Demo: TextRepulsionDemo,
};
