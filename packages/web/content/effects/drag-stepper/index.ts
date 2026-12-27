import { DragStepperDemo } from "@/components/effects/DragStepperDemo";
import type { EffectModule } from "../types";
import { buildDragStepperPrompt } from "./prompt";
import { dragStepperSpec } from "./spec";

export const dragStepper: EffectModule = {
  spec: dragStepperSpec,
  buildPrompt: buildDragStepperPrompt,
  Demo: DragStepperDemo,
};
