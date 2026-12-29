import { CursorInvertTextDemo } from "@/components/effects/CursorInvertTextDemo";
import type { EffectModule } from "../types";
import { buildCursorInvertTextPrompt } from "./prompt";
import { cursorInvertTextSpec } from "./spec";

export const cursorInvertText: EffectModule = {
  spec: cursorInvertTextSpec,
  buildPrompt: buildCursorInvertTextPrompt,
  Demo: CursorInvertTextDemo,
};
