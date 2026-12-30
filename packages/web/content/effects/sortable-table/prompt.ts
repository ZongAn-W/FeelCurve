import { componentPrompt } from "../shared/component-prompt";
import { sortableTableSpec, instructions } from "./spec";

export const buildSortableTablePrompt = componentPrompt(sortableTableSpec, instructions);
