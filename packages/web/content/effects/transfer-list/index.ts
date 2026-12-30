import { TransferListDemo } from "@/components/effects/TransferListDemo";
import type { EffectModule } from "../types";
import { buildTransferListPrompt } from "./prompt";
import { transferListSpec } from "./spec";

export const transferList: EffectModule = {
  spec: transferListSpec,
  buildPrompt: buildTransferListPrompt,
  Demo: TransferListDemo,
};
