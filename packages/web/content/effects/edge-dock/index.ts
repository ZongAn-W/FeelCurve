import { EdgeDockDemo } from "@/components/effects/EdgeDockDemo";
import type { EffectModule } from "../types";
import { buildEdgeDockPrompt } from "./prompt";
import { edgeDockSpec } from "./spec";

export const edgeDock: EffectModule = {
  spec: edgeDockSpec,
  buildPrompt: buildEdgeDockPrompt,
  Demo: EdgeDockDemo,
};
