import { EventTimelineDemo } from "@/components/effects/EventTimelineDemo";
import type { EffectModule } from "../types";
import { buildEventTimelinePrompt } from "./prompt";
import { eventTimelineSpec } from "./spec";

export const eventTimeline: EffectModule = {
  spec: eventTimelineSpec,
  buildPrompt: buildEventTimelinePrompt,
  Demo: EventTimelineDemo,
};
