import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: pageSlideSpec, instructions } = interactiveSpec({
  slug: "page-slide",
  component: "PageSlide",
  category: "layout",
  input: "button",
  name: { zh: "双向推入转场", en: "Page Slide" },
  tagline: {
    zh: "点按进入下一页，当前页缩小滑出，返回时反向播放",
    en: "Tap to slide in a new page as the old one shrinks and reverse on return",
  },
  description: {
    zh: "适用于页面预览和引导步骤。两页相隔一个容器宽度，非当前页缩小到 scale 百分比。",
    en: "Use this for page previews and onboarding steps. Keep pages one frame apart and shrink the inactive one to scale percent.",
  },
  tags: ["page", "slide", "transition"],
  params: [
    slider("scale", "退场比例", "Exit scale", "%", 72, 96, 4, defaults.scale),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "两页相隔一个容器宽度，非当前页缩小到 scale 百分比。",
    en: "Keep pages one frame apart and shrink the inactive one to scale percent.",
  },
  boundary: {
    zh: "切换时容器宽度固定，隐藏页不接受输入。",
    en: "Keep frame width fixed and prevent input on the hidden page.",
  },
});
