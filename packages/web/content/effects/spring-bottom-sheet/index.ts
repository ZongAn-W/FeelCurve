import { SpringBottomSheetDemo } from "@/components/effects/SpringBottomSheetDemo";
import type { EffectModule } from "../types";
import { buildSpringBottomSheetPrompt } from "./prompt";
import { springBottomSheetSpec } from "./spec";

export const springBottomSheet: EffectModule = {
  spec: springBottomSheetSpec,
  buildPrompt: buildSpringBottomSheetPrompt,
  Demo: SpringBottomSheetDemo,
};
