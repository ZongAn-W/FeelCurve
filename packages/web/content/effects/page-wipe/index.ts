import { PageWipeDemo } from "@/components/effects/PageWipeDemo";
import type { EffectModule } from "../types";
import { buildPageWipePrompt } from "./prompt";
import { pageWipeSpec } from "./spec";

export const pageWipe: EffectModule = {
  spec: pageWipeSpec,
  buildPrompt: buildPageWipePrompt,
  Demo: PageWipeDemo,
};
