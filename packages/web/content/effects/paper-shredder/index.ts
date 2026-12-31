import { PaperShredderDemo } from "@/components/effects/PaperShredderDemo";
import type { EffectModule } from "../types";
import { buildPaperShredderPrompt } from "./prompt";
import { paperShredderSpec } from "./spec";

export const paperShredder: EffectModule = {
  spec: paperShredderSpec,
  buildPrompt: buildPaperShredderPrompt,
  Demo: PaperShredderDemo,
};
