import { componentPrompt } from "../shared/component-prompt";
import { eventTimelineSpec, instructions } from "./spec";

export const buildEventTimelinePrompt = componentPrompt(eventTimelineSpec, instructions);
