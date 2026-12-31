import { componentPrompt } from "../shared/component-prompt";
import { commentFeedSpec, instructions } from "./spec";

export const buildCommentFeedPrompt = componentPrompt(commentFeedSpec, instructions);
