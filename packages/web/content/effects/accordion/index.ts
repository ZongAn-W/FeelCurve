import { AccordionDemo } from "@/components/effects/AccordionDemo";
import type { EffectModule } from "../types";
import { buildAccordionPrompt } from "./prompt";
import { accordionSpec } from "./spec";

export const accordion: EffectModule = {
  spec: accordionSpec,
  buildPrompt: buildAccordionPrompt,
  Demo: AccordionDemo,
};
