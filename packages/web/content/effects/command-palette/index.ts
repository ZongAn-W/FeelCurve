import { CommandPaletteDemo } from "@/components/effects/CommandPaletteDemo";
import type { EffectModule } from "../types";
import { buildCommandPalettePrompt } from "./prompt";
import { commandPaletteSpec } from "./spec";

export const commandPalette: EffectModule = {
  spec: commandPaletteSpec,
  buildPrompt: buildCommandPalettePrompt,
  Demo: CommandPaletteDemo,
};
