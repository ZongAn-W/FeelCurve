import { PermissionMatrixDemo } from "@/components/effects/PermissionMatrixDemo";
import type { EffectModule } from "../types";
import { buildPermissionMatrixPrompt } from "./prompt";
import { permissionMatrixSpec } from "./spec";

export const permissionMatrix: EffectModule = {
  spec: permissionMatrixSpec,
  buildPrompt: buildPermissionMatrixPrompt,
  Demo: PermissionMatrixDemo,
};
