import { PixelDissolveDemo } from "@/components/effects/PixelDissolveDemo";
import type { EffectModule } from "../types";
import { buildPixelDissolvePrompt } from "./prompt";
import { pixelDissolveSpec } from "./spec";

export const pixelDissolve: EffectModule = {
  spec: pixelDissolveSpec,
  buildPrompt: buildPixelDissolvePrompt,
  Demo: PixelDissolveDemo,
};
