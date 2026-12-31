import { StorageQuotaDemo } from "@/components/effects/StorageQuotaDemo";
import type { EffectModule } from "../types";
import { buildStorageQuotaPrompt } from "./prompt";
import { storageQuotaSpec } from "./spec";

export const storageQuota: EffectModule = {
  spec: storageQuotaSpec,
  buildPrompt: buildStorageQuotaPrompt,
  Demo: StorageQuotaDemo,
};
