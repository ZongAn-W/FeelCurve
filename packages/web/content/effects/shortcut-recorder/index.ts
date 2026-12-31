import { ShortcutRecorderDemo } from "@/components/effects/ShortcutRecorderDemo";
import type { EffectModule } from "../types";
import { buildShortcutRecorderPrompt } from "./prompt";
import { shortcutRecorderSpec } from "./spec";

export const shortcutRecorder: EffectModule = {
  spec: shortcutRecorderSpec,
  buildPrompt: buildShortcutRecorderPrompt,
  Demo: ShortcutRecorderDemo,
};
