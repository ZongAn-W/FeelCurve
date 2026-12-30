import { componentPrompt } from "../shared/component-prompt";
import { kanbanDragDropSpec, instructions } from "./spec";

export const buildKanbanDragDropPrompt = componentPrompt(kanbanDragDropSpec, instructions);
