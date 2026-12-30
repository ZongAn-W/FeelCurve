import { BookmarkToggleDemo } from "@/components/effects/BookmarkToggleDemo";
import type { EffectModule } from "../types";
import { buildBookmarkTogglePrompt } from "./prompt";
import { bookmarkToggleSpec } from "./spec";

export const bookmarkToggle: EffectModule = {
  spec: bookmarkToggleSpec,
  buildPrompt: buildBookmarkTogglePrompt,
  Demo: BookmarkToggleDemo,
};
