import { TiltCardDemo } from "@/components/effects/TiltCardDemo";
import type { EffectModule } from "../types";
import { buildTiltCardPrompt } from "./prompt";
import { tiltCardSpec } from "./spec";

export const tiltCard: EffectModule = {
  spec: tiltCardSpec,
  buildPrompt: buildTiltCardPrompt,
  Demo: TiltCardDemo,
};
