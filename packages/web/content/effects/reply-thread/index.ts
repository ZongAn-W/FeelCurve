import { ReplyThreadDemo } from "@/components/effects/ReplyThreadDemo";
import type { EffectModule } from "../types";
import { buildReplyThreadPrompt } from "./prompt";
import { replyThreadSpec } from "./spec";

export const replyThread: EffectModule = {
  spec: replyThreadSpec,
  buildPrompt: buildReplyThreadPrompt,
  Demo: ReplyThreadDemo,
};
