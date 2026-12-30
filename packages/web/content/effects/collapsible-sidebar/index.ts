import { CollapsibleSidebarDemo } from "@/components/effects/CollapsibleSidebarDemo";
import type { EffectModule } from "../types";
import { buildCollapsibleSidebarPrompt } from "./prompt";
import { collapsibleSidebarSpec } from "./spec";

export const collapsibleSidebar: EffectModule = {
  spec: collapsibleSidebarSpec,
  buildPrompt: buildCollapsibleSidebarPrompt,
  Demo: CollapsibleSidebarDemo,
};
