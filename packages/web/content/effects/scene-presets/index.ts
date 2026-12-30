import { ScenePresetsDemo } from "@/components/effects/ScenePresetsDemo";
import type { EffectModule } from "../types";
import { buildScenePresetsPrompt } from "./prompt";
import { scenePresetsSpec } from "./spec";

export const scenePresets: EffectModule = {
  spec: scenePresetsSpec,
  buildPrompt: buildScenePresetsPrompt,
  Demo: ScenePresetsDemo,
};
