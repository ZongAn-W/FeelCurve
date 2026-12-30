import { FloatingToolbarDemo } from "@/components/effects/FloatingToolbarDemo";
import type { EffectModule } from "../types";
import { buildFloatingToolbarPrompt } from "./prompt";
import { floatingToolbarSpec } from "./spec";

export const floatingToolbar: EffectModule = {
  spec: floatingToolbarSpec,
  buildPrompt: buildFloatingToolbarPrompt,
  Demo: FloatingToolbarDemo,
};
