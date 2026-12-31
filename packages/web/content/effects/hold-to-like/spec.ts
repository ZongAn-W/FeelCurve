import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: holdToLikeSpec, instructions } = interactiveSpec({
  slug: "hold-to-like",
  component: "HoldToLike",
  category: "layout",
  input: "repeat",
  name: { zh: "长按连赞", en: "Hold to Like" },
  tagline: {
    zh: "按住爱心连续加赞，松手停在当前数",
    en: "Hold the heart to add likes and release to stop",
  },
  description: {
    zh: "适用于直播互动和连续鼓掌。按下先加一，之后按 interval 毫秒递增，失焦和取消时停止。",
    en: "Use this for live reactions and repeated applause. Increment immediately and every interval milliseconds until blur or cancellation.",
  },
  tags: ["reaction", "repeat", "likes"],
  params: [
    slider("interval", "连赞间隔", "Repeat interval", "ms", 80, 320, 20, defaults.interval),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按下先加一，每隔 interval 毫秒再加一。主爱心在一个间隔内回弹，每颗小爱心独立上浮 duration 毫秒，松手后让已出现的爱心飞完。",
    en: "Increment on press and every interval milliseconds. Finish each pulse within one interval. Let each small heart float independently for duration milliseconds and finish after release.",
  },
  boundary: {
    zh: "松手后等待 2 个间隔，计数不再增加。",
    en: "The count stays fixed for two intervals after release.",
  },
});
