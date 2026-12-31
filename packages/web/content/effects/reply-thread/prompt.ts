import { componentPrompt } from "../shared/component-prompt";
import { replyThreadSpec, instructions } from "./spec";

export const buildReplyThreadPrompt = componentPrompt(replyThreadSpec, instructions);
