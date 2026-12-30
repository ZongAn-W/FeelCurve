import { KanbanDragDropDemo } from "@/components/effects/KanbanDragDropDemo";
import type { EffectModule } from "../types";
import { buildKanbanDragDropPrompt } from "./prompt";
import { kanbanDragDropSpec } from "./spec";

export const kanbanDragDrop: EffectModule = {
  spec: kanbanDragDropSpec,
  buildPrompt: buildKanbanDragDropPrompt,
  Demo: KanbanDragDropDemo,
};
