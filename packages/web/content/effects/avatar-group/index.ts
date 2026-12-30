import { AvatarGroupDemo } from "@/components/effects/AvatarGroupDemo";
import type { EffectModule } from "../types";
import { buildAvatarGroupPrompt } from "./prompt";
import { avatarGroupSpec } from "./spec";

export const avatarGroup: EffectModule = {
  spec: avatarGroupSpec,
  buildPrompt: buildAvatarGroupPrompt,
  Demo: AvatarGroupDemo,
};
