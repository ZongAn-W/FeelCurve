import { AutoHideNavDemo } from "@/components/effects/AutoHideNavDemo";
import type { EffectModule } from "../types";
import { buildAutoHideNavPrompt } from "./prompt";
import { autoHideNavSpec } from "./spec";

export const autoHideNav: EffectModule = {
  spec: autoHideNavSpec,
  buildPrompt: buildAutoHideNavPrompt,
  Demo: AutoHideNavDemo,
};
