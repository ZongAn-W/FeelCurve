import { BalloonComboDemo } from "@/components/effects/BalloonComboDemo";
import type { EffectModule } from "../types";
import { buildBalloonComboPrompt } from "./prompt";
import { balloonComboSpec } from "./spec";

export const balloonCombo: EffectModule = {
  spec: balloonComboSpec,
  buildPrompt: buildBalloonComboPrompt,
  Demo: BalloonComboDemo,
};
