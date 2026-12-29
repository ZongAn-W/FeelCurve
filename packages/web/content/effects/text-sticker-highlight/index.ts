import { TextStickerHighlightDemo } from "@/components/effects/TextStickerHighlightDemo";
import type { EffectModule } from "../types";
import { buildTextStickerHighlightPrompt } from "./prompt";
import { textStickerHighlightSpec } from "./spec";

export const textStickerHighlight: EffectModule = {
  spec: textStickerHighlightSpec,
  buildPrompt: buildTextStickerHighlightPrompt,
  Demo: TextStickerHighlightDemo,
};
