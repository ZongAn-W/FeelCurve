import { CommentFeedDemo } from "@/components/effects/CommentFeedDemo";
import type { EffectModule } from "../types";
import { buildCommentFeedPrompt } from "./prompt";
import { commentFeedSpec } from "./spec";

export const commentFeed: EffectModule = {
  spec: commentFeedSpec,
  buildPrompt: buildCommentFeedPrompt,
  Demo: CommentFeedDemo,
};
