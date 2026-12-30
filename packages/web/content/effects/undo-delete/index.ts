import { UndoDeleteDemo } from "@/components/effects/UndoDeleteDemo";
import type { EffectModule } from "../types";
import { buildUndoDeletePrompt } from "./prompt";
import { undoDeleteSpec } from "./spec";

export const undoDelete: EffectModule = {
  spec: undoDeleteSpec,
  buildPrompt: buildUndoDeletePrompt,
  Demo: UndoDeleteDemo,
};
