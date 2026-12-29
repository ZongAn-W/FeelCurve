import { MovingUnderlineLinksDemo } from "@/components/effects/MovingUnderlineLinksDemo";
import type { EffectModule } from "../types";
import { buildMovingUnderlineLinksPrompt } from "./prompt";
import { movingUnderlineLinksSpec } from "./spec";

export const movingUnderlineLinks: EffectModule = {
  spec: movingUnderlineLinksSpec,
  buildPrompt: buildMovingUnderlineLinksPrompt,
  Demo: MovingUnderlineLinksDemo,
};
