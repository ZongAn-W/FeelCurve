import { DockMagnificationDemo } from "@/components/effects/DockMagnificationDemo";
import type { EffectModule } from "../types";
import { buildDockMagnificationPrompt } from "./prompt";
import { dockMagnificationSpec } from "./spec";

export const dockMagnification: EffectModule = {
  spec: dockMagnificationSpec,
  buildPrompt: buildDockMagnificationPrompt,
  Demo: DockMagnificationDemo,
};
