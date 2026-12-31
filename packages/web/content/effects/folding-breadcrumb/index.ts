import { FoldingBreadcrumbDemo } from "@/components/effects/FoldingBreadcrumbDemo";
import type { EffectModule } from "../types";
import { buildFoldingBreadcrumbPrompt } from "./prompt";
import { foldingBreadcrumbSpec } from "./spec";

export const foldingBreadcrumb: EffectModule = {
  spec: foldingBreadcrumbSpec,
  buildPrompt: buildFoldingBreadcrumbPrompt,
  Demo: FoldingBreadcrumbDemo,
};
