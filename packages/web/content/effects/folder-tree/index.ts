import { FolderTreeDemo } from "@/components/effects/FolderTreeDemo";
import type { EffectModule } from "../types";
import { buildFolderTreePrompt } from "./prompt";
import { folderTreeSpec } from "./spec";

export const folderTree: EffectModule = {
  spec: folderTreeSpec,
  buildPrompt: buildFolderTreePrompt,
  Demo: FolderTreeDemo,
};
