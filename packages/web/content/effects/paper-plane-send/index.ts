import { PaperPlaneSendDemo } from "@/components/effects/PaperPlaneSendDemo";
import type { EffectModule } from "../types";
import { buildPaperPlaneSendPrompt } from "./prompt";
import { paperPlaneSendSpec } from "./spec";

export const paperPlaneSend: EffectModule = {
  spec: paperPlaneSendSpec,
  buildPrompt: buildPaperPlaneSendPrompt,
  Demo: PaperPlaneSendDemo,
};
