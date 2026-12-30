import { ImageBlindsDemo } from "@/components/effects/ImageBlindsDemo";
import type { EffectModule } from "../types";
import { buildImageBlindsPrompt } from "./prompt";
import { imageBlindsSpec } from "./spec";

export const imageBlinds: EffectModule = {
  spec: imageBlindsSpec,
  buildPrompt: buildImageBlindsPrompt,
  Demo: ImageBlindsDemo,
};
