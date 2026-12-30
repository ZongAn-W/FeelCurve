import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: eventTimelineSpec, instructions } = interactiveSpec({
  slug: "event-timeline",
  component: "EventTimeline",
  category: "layout",
  input: "button",
  name: { zh: "日程时间线", en: "Event Timeline" },
  tagline: {
    zh: "点时间节点，进度线延伸到对应记录",
    en: "Pick a time to extend the line to that event",
  },
  description: {
    zh: "适用于活动日程和发货追踪。三个等距节点对应进度 0%、50% 和 100%。",
    en: "Use this for event schedules and shipment tracking. Map three evenly spaced events to 0%, 50%, and 100%.",
  },
  tags: ["list", "timeline", "events"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "三个等距节点对应进度 0%、50% 和 100%。",
    en: "Map three evenly spaced events to 0%, 50%, and 100%.",
  },
  boundary: {
    zh: "从末项返回中间，线长恢复到 50%。",
    en: "Returning from the last event to the middle restores 50%.",
  },
});
