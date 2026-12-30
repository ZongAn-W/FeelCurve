import { RevisionDiffDemo } from "@/components/effects/RevisionDiffDemo";
import type { EffectModule } from "../types";
import { buildRevisionDiffPrompt } from "./prompt";
import { revisionDiffSpec } from "./spec";

export const revisionDiff: EffectModule = {
  spec: revisionDiffSpec,
  buildPrompt: buildRevisionDiffPrompt,
  Demo: RevisionDiffDemo,
};
