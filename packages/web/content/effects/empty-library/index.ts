import { EmptyLibraryDemo } from "@/components/effects/EmptyLibraryDemo";
import type { EffectModule } from "../types";
import { buildEmptyLibraryPrompt } from "./prompt";
import { emptyLibrarySpec } from "./spec";

export const emptyLibrary: EffectModule = {
  spec: emptyLibrarySpec,
  buildPrompt: buildEmptyLibraryPrompt,
  Demo: EmptyLibraryDemo,
};
