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
    zh: "切换揽收、运输和送达节点，配送车沿路线移动，接近目标时显示新状态。",
    en: "Select pickup, transit, or delivery. The van follows the route and the status appears as it arrives.",
  },
  tags: ["list", "timeline", "events"],
  params: [
    slider("size", "标记直径", "Marker diameter", "px", 10, 24, 2, defaults.size),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "三个节点等距，进度分别为 0%、50% 和 100%。配送车与进度线共用缓动，返回时车头掉转，经过 duration 的 62% 后淡入状态。",
    en: "Place three stops at 0%, 50%, and 100%. Move the van and progress line with the same easing. Turn the van on reversal and fade in the status after 62% of duration.",
  },
  boundary: {
    zh: "从末项返回中间，线长恢复到 50%。",
    en: "Returning from the last event to the middle restores 50%.",
  },
});
