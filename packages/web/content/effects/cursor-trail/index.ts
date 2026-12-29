import { CursorTrailDemo } from "@/components/effects/CursorTrailDemo";
import type { EffectModule } from "../types";
import { buildCursorTrailPrompt } from "./prompt";
import { cursorTrailSpec } from "./spec";

export const cursorTrail: EffectModule = {
  spec: cursorTrailSpec,
  buildPrompt: buildCursorTrailPrompt,
  Demo: CursorTrailDemo,
};
