import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: scrollStorySpec, instructions } = interactiveSpec({
  slug: "scroll-story",
  component: "ScrollStory",
  category: "scroll",
  input: "scroll",
  name: { zh: "滚动分镜切换", en: "Scroll Story" },
  tagline: {
    zh: "滚动到下一段时，配图和章节名称同步更换",
    en: "Scroll to change the landscape and chapter title together",
  },
  description: {
    zh: "适用于旅行游记和项目时间线。在四分之一与四分之三处，以 fade 为区间宽度交叉淡化三幅图。",
    en: "Use this for travel stories and project timelines. Crossfade three scenes at 25% and 75% using fade as the window width.",
  },
  tags: ["scroll", "story", "chapter"],
  params: [
    slider("fade", "淡化区间", "Fade window", "%", 4, 24, 2, defaults.fade),
    slider("distance", "滚动行程", "Scroll distance", "px", 200, 1000, 50, defaults.distance),
  ],
  geometry: {
    zh: "在四分之一与四分之三处，以 fade 为区间宽度交叉淡化三幅图。",
    en: "Crossfade three scenes at 25% and 75% using fade as the window width.",
  },
  boundary: {
    zh: "同一时刻只有一个章节名称供读屏朗读。",
    en: "Expose only one chapter name to screen readers at a time.",
  },
});
